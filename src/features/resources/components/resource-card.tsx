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
      if (!resource.streamVideo && !CAN_INLINE.has(resource.fileType)) {
        window.open(url, "_blank", "noopener,noreferrer");
        return;
      }
      setPreviewUrl(url);
    } catch {
      // Access is always resolved through the API entitlement check.
    } finally {
      setLoading(false);
    }
  }

  async function download() {
    trackDownload(resource.id);
    try {
      const url = await resourcesRepository.createAccessUrl(resource.id, true);
      window.location.assign(url);
    } catch {
      // The API error layer provides feedback.
    }
  }

  return <>
    <Card className="group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-white p-0 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg">
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-100">
        <img
          src={resource.thumbnailUrl || "/resources/default-resource.jpg"}
          alt={resource.title}
          loading="lazy"
          onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = "/resources/default-resource.jpg"; }}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.025]"
        />
        <div className="absolute left-3 top-3"><Badge className="border-0 bg-navy-900/90 text-white shadow-sm">{resource.category}</Badge></div>
        <div className="absolute right-3 top-3"><Badge variant="navy" className="border border-white/70 bg-white/95 text-slate-700 shadow-sm">{resource.fileType}</Badge></div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col p-4">
        <h3 className="line-clamp-2 min-h-[2.75rem] text-sm font-bold leading-5 text-text-primary">{resource.title}</h3>
        <p className="mt-2 line-clamp-3 min-h-[3.75rem] text-xs leading-5 text-text-secondary">{resource.description}</p>

        <div className="mt-auto grid grid-cols-2 gap-2 pt-5">
          <Button variant="primary" size="sm" className="h-9 w-full min-w-0 gap-1.5 px-2 text-xs" onClick={openPreview} disabled={loading}>
            {loading ? <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" /> : <Eye className="h-3.5 w-3.5 shrink-0" />}
            <span className="truncate">View</span>
          </Button>
          <Button variant="secondary" size="sm" className="h-9 w-full min-w-0 gap-1.5 px-2 text-xs" onClick={download} disabled={resource.streamVideo} title={resource.streamVideo ? "This video is stream-only" : "Download resource"}>
            <Download className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{resource.streamVideo ? "Stream only" : "Download"}</span>
          </Button>
        </div>
      </div>
    </Card>

    <Dialog open={!!previewUrl} onOpenChange={(open) => !open && setPreviewUrl(null)}>
      <DialogContent className="flex h-[85vh] w-[95vw] max-w-5xl flex-col">
        <DialogHeader><DialogTitle>{resource.title}</DialogTitle></DialogHeader>
        {previewUrl && <iframe src={previewUrl} title={resource.title} className="min-h-0 w-full flex-1 rounded-lg border" />}
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="secondary" onClick={() => previewUrl && window.open(previewUrl, "_blank", "noopener,noreferrer")}><ExternalLink className="h-4 w-4" />Open in new tab</Button>
          {!resource.streamVideo && <Button onClick={download}><Download className="h-4 w-4" />Download</Button>}
        </div>
      </DialogContent>
    </Dialog>
  </>;
}
