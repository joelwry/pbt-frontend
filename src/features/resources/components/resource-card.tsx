"use client";
import { useState } from "react";
import { FileSpreadsheet, FileText, Video, FileType2, Archive, Download, Eye, Loader2, ExternalLink } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useTrackDownload } from "@/features/resources/hooks/use-resources";
import { resourcesRepository } from "@/features/resources/repositories/resources.repository";
import type { Resource, ResourceFileType } from "@/features/resources/types";

const FILE_TYPE_ICON: Record<ResourceFileType, typeof FileText> = { XLSX: FileSpreadsheet, PDF: FileText, MP4: Video, DOCX: FileType2, ZIP: Archive };
const FILE_TYPE_COLOR: Record<ResourceFileType, string> = { XLSX: "bg-sky-tint text-sky-600", PDF: "bg-orange-tint text-orange-500", MP4: "bg-[#F1F5F9] text-slate-500", DOCX: "bg-sky-tint text-sky-600", ZIP: "bg-[#F1F5F9] text-slate-500" };
const CAN_INLINE = new Set<ResourceFileType>(["PDF", "MP4"]);

export function ResourceCard({ resource }: { resource: Resource }) {
  const Icon = FILE_TYPE_ICON[resource.fileType] ?? FileText;
  const { mutate: trackDownload } = useTrackDownload();
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  async function openPreview() {
    setLoading(true);
    try {
      const url = await resourcesRepository.createAccessUrl(resource.id);
      if (!resource.streamVideo && !CAN_INLINE.has(resource.fileType)) { window.open(url, "_blank", "noopener,noreferrer"); return; }
      setPreviewUrl(url);
    } catch { /* Do not fall back to raw asset URLs: all file access must pass the API entitlement check. */ }
    finally { setLoading(false); }
  }
  async function download() {
    trackDownload(resource.id);
    try { const url = await resourcesRepository.createAccessUrl(resource.id, true); window.location.assign(url); }
    catch { /* the API error layer provides feedback */ }
  }
  return <>
    <Card className="pbt-hover-lift flex h-full min-w-0 flex-col overflow-hidden">
      {resource.thumbnailUrl ? <div className="relative mb-3 aspect-[16/9] overflow-hidden rounded-xl bg-slate-50"><img src={resource.thumbnailUrl} alt="" className="h-full w-full object-cover" loading="lazy"/></div> : <div className="flex items-start justify-between"><div className={`flex h-11 w-11 items-center justify-center rounded-xl ${FILE_TYPE_COLOR[resource.fileType] ?? "bg-slate-100"}`}><Icon className="h-5 w-5"/></div><Badge variant="outline">{resource.fileType}</Badge></div>}
      <div className="flex min-w-0 items-start justify-between gap-2"><p className="min-w-0 flex-1 break-words text-sm font-semibold leading-snug text-text-primary">{resource.title}</p>{resource.thumbnailUrl && <Badge variant="outline" className="shrink-0">{resource.fileType}</Badge>}</div>
      <p className="mt-1.5 text-xs text-text-muted">{resource.metaLabel}</p>
      {resource.downloadUrl ? <div className="mt-auto grid grid-cols-1 gap-2 pt-4 2xl:grid-cols-2"><Button variant="secondary" size="sm" className="h-9 min-w-0 w-full px-1.5 text-xs" onClick={openPreview} disabled={loading}>{loading ? <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin"/> : <Eye className="h-3.5 w-3.5 shrink-0"/>}<span className="truncate">View</span></Button><Button variant="secondary" size="sm" className="h-9 min-w-0 w-full px-1.5 text-xs" onClick={download} disabled={resource.streamVideo} title={resource.streamVideo ? "This video is stream-only" : "Download resource"}><Download className="h-3.5 w-3.5 shrink-0"/><span className="truncate">{resource.streamVideo ? "Stream only" : "Download"}</span></Button></div> : <Button variant="secondary" size="sm" className="mt-auto mt-4 w-full" disabled>Unavailable</Button>}
    </Card>
    <Dialog open={!!previewUrl} onOpenChange={(open) => !open && setPreviewUrl(null)}>
      <DialogContent className="flex h-[85vh] w-[95vw] max-w-5xl flex-col"><DialogHeader><DialogTitle>{resource.title}</DialogTitle></DialogHeader>
        {previewUrl && <iframe src={previewUrl} title={resource.title} className="min-h-0 w-full flex-1 rounded-lg border"/>}
        <div className="flex flex-wrap justify-end gap-2"><Button variant="secondary" onClick={() => previewUrl && window.open(previewUrl, "_blank", "noopener,noreferrer")}><ExternalLink className="h-4 w-4"/>Open in new tab</Button>{!resource.streamVideo && <Button onClick={download}><Download className="h-4 w-4"/>Download</Button>}</div>
      </DialogContent>
    </Dialog>
  </>;
}
