export type AdminResourceCategory = "Download" | "Template" | "Guide" | "Worksheet" | "Video" | "Checklist" | "Toolkit";
export type AdminResourceFileType = "XLSX" | "PDF" | "MP4" | "DOCX" | "ZIP";
export type AdminResourceStatus = "Published" | "Draft";
export type ResourceVisibility = "all" | "plus-mentorship" | "mentorship";

export interface AdminResource {
  id: string;
  title: string;
  category: AdminResourceCategory;
  fileType: AdminResourceFileType;
  engagementLabel: string; // "2.4k downloads" or "New"
  status: AdminResourceStatus;
  description: string;
  visibility: ResourceVisibility;
  metaLabel: string; // "12 pages", "58 min", "Interactive"
  fileUrl: string;
  thumbnailUrl?: string;
  fileSource?: 'upload' | 'external';
  storageProvider?: string;
  fileSize?: number;
}

export interface AdminResourcesStats {
  publishedTotal: number;
  totalDownloadsLabel: string;
  draftsCount: number;
  topCategoryLabel: string;
}
