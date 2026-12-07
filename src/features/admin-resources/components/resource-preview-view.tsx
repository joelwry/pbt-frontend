"use client";
import Link from "next/link";
import { ExternalLink, Pencil, FileText } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAdminResource } from "@/features/admin-resources/hooks/use-admin-resources";
import { adminApiClient } from "@/lib/admin-api-client";
import { useEffect, useState } from "react";
export function ResourcePreviewView({ resourceId }: { resourceId: string }) {
 const { data: r, isLoading, isError } = useAdminResource(resourceId);
 const [localPreview, setLocalPreview] = useState<string | null>(null);
 const [previewError, setPreviewError] = useState(false);
 useEffect(() => {
  let objectUrl: string | undefined;
  let cancelled = false;
  if (r && (r.storageProvider === "local" || r.storageProvider === "bunny" || r.fileUrl.includes("/uploads/resources/"))) {
    adminApiClient.get(`/admin/resources/${resourceId}/file`, { responseType: "blob" })
      .then(({ data }) => { if (!cancelled) { objectUrl = URL.createObjectURL(data); setLocalPreview(objectUrl); } })
      .catch(() => { if (!cancelled) setPreviewError(true); });
  }
  return () => { cancelled = true; if (objectUrl) URL.revokeObjectURL(objectUrl); };
}, [r, resourceId]);
 if (isLoading) return <div className="p-8">Loading resource preview…</div>;
 if (isError || !r) return <div className="p-8">Could not load this resource.</div>;
 const url = r.storageProvider === "local" || r.storageProvider === "bunny" || r.fileUrl.includes("/uploads/resources/") ? localPreview || "" : r.fileUrl;
 const isVideo = r.fileType === "MP4";
 return <div className="space-y-5"><PageHeader title={r.title} description="Admin preview — member access rules do not restrict administrators." backHref="/admin/resources" backLabel="Resources"/><Card className="p-5"><div className="flex justify-between items-center gap-3 mb-4"><div><p className="font-semibold">{r.category} · {r.fileType}</p><p className="text-sm text-text-muted">Visibility: {r.visibility} · {r.status}</p></div><Button asChild><Link href={`/admin/resources/${resourceId}`}><Pencil className="h-4 w-4"/>Edit resource</Link></Button></div>{r.fileUrl ? <>{(r.storageProvider === "local" || r.storageProvider === "bunny" || r.fileUrl.includes("/uploads/resources/")) && !localPreview && !previewError ? <p className="text-sm py-6">Loading secure preview…</p> : previewError ? <div className="rounded-xl border border-amber-200 bg-amber-50 p-5"><p className="text-sm font-semibold text-amber-900">We couldn&apos;t load the secure preview.</p><p className="mt-1 text-xs text-amber-800">Check that the backend preview endpoint is deployed and that the admin session is valid. You can retry by refreshing this page.</p></div> : <div className="w-full h-[70vh] border rounded-xl overflow-hidden bg-slate-50">{isVideo ? <iframe src={url} title={r.title} className="w-full h-full" allow="accelerometer; autoplay; encrypted-media; picture-in-picture" allowFullScreen/> : <iframe src={url} title={r.title} className="w-full h-full"/>}</div>}<p className="text-xs text-text-muted mt-3">If this format cannot preview in the browser, open the source in a new tab.</p>{url && <Button variant="secondary" asChild className="mt-2"><a href={url} target="_blank" rel="noopener noreferrer"><ExternalLink className="h-4 w-4"/>Open file in new tab</a></Button>}</> : <div className="py-16 text-center"><FileText className="mx-auto h-8 w-8 text-text-muted"/><p className="mt-3">No file or link has been attached.</p></div>}</Card></div>;
}
