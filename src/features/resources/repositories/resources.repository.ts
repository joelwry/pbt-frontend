import { apiClient } from "@/lib/api-client";
import type { ApiSuccess, ApiPaginated } from "@/types/api";
import type { Resource, FeaturedToolkit, ResourceCategory, ResourceFileType } from "@/features/resources/types";

export interface ResourcesQuery {
  category: ResourceCategory | "All";
  search: string;
  page: number;
  limit: number;
}

interface BackendResource {
  _id: string;
  title: string;
  type: ResourceCategory;
  fileType: ResourceFileType;
  metaLabel: string;
  description?: string;
  fileUrl: string;
  fileSource?: 'upload' | 'external';
  streamVideo?: boolean;
  thumbnailUrl?: string;
}


function resolveThumbnailUrl(value?: string): string {
  if (!value) return "/resources/default-resource.jpg";
  // Absolute Bunny CDN / other hosted image URLs are used as-is.
  if (/^(https?:)?\/\//i.test(value) || value.startsWith("data:")) return value;
  // Backward compatibility for records seeded before launch artwork moved to Next public/.
  if (value.startsWith("/assets/resources/")) return value.replace("/assets/resources/", "/resources/");
  if (value.startsWith("/resources/")) return value;
  return value.startsWith("/") ? value : `/${value}`;
}

function toResource(r: BackendResource): Resource {
  return {
    id: r._id,
    title: r.title,
    category: r.type,
    fileType: r.fileType,
    metaLabel: r.metaLabel,
    description: r.description || "Access this resource from your PBT learning library.",
    downloadUrl: r.fileUrl,
    streamVideo: r.streamVideo,
    thumbnailUrl: resolveThumbnailUrl(r.thumbnailUrl),
  };
}

function toFeaturedToolkit(r: BackendResource & { description: string }): FeaturedToolkit {
  return {
    id: r._id,
    badgeLabel: "Featured Toolkit",
    title: r.title,
    description: r.description,
    downloadUrl: r.fileUrl,
    streamVideo: r.streamVideo,
  };
}

export const resourcesRepository = {
  async getFeaturedToolkit(): Promise<ApiSuccess<FeaturedToolkit> | null> {
    try {
      const { data } = await apiClient.get<ApiSuccess<BackendResource & { description: string }>>("/resources/featured");
      return { success: true, message: data.message, data: toFeaturedToolkit(data.data) };
    } catch {
      // No resources exist yet — an honest empty state, not an error.
      return null;
    }
  },

  async getResourcesPage(query: ResourcesQuery): Promise<ApiPaginated<Resource>> {
    const { data } = await apiClient.get<ApiPaginated<BackendResource>>("/resources", {
      params: { type: query.category, search: query.search || undefined, page: query.page, limit: query.limit },
    });
    return { success: true, data: data.data.map(toResource), pagination: data.pagination };
  },

  async createAccessUrl(resourceId: string, download = false): Promise<string> {
    const { data } = await apiClient.get<ApiSuccess<{ fileUrl: string }>>(`/resources/${resourceId}/access`, { params: download ? { download: '1' } : undefined });
    const fileUrl = data.data.fileUrl;
    // API returns a relative protected route. Resolve it against the Express API
    // base URL (not the Next.js origin), otherwise localhost:3000/api/... 404s.
    if (/^https?:\/\//i.test(fileUrl)) return fileUrl;
    const apiBase = apiClient.defaults.baseURL || "http://localhost:5000/api/v1";
    const apiOrigin = process.env.NEXT_PUBLIC_API_ORIGIN
      || (apiBase.startsWith("http") ? new URL(apiBase).origin : (typeof window !== "undefined" ? window.location.origin : "http://localhost:3000"));
    // When the frontend is configured with a relative API base (common in
    // local .env files), signed API file routes must still target Express,
    // not the Next.js server on port 3000.
    const base = new URL(apiBase, apiOrigin);
    return new URL(fileUrl, base.origin).toString();
  },

  /** Fire-and-forget download tracking — the actual file fetch is the plain href, this just records it happened. */
  async trackDownload(resourceId: string): Promise<void> {
    await apiClient.post(`/resources/${resourceId}/download`, {});
  },
};
