"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Save, FileEdit, ImagePlus, X } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { ErrorState } from "@/components/shared/error-state";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { FileUploadDropzone } from "@/components/shared/file-upload-dropzone";
import { useToast } from "@/providers/toast-provider";
import { useAdminResource, useSaveResource, useUploadResourceFile, useUploadResourceThumbnail } from "@/features/admin-resources/hooks/use-admin-resources";
import type { AdminResource, AdminResourceCategory, AdminResourceFileType, ResourceVisibility } from "@/features/admin-resources/types";

const CATEGORIES: AdminResourceCategory[] = ["Download", "Template", "Guide", "Worksheet", "Video", "Checklist", "Toolkit"];
const FILE_TYPES: AdminResourceFileType[] = ["XLSX", "PDF", "MP4", "DOCX", "ZIP"];

const editorSchema = z.object({
  title: z.string().min(3, "Give the resource a title"),
  category: z.enum(["Download", "Template", "Guide", "Worksheet", "Video", "Checklist", "Toolkit"]),
  fileType: z.enum(["XLSX", "PDF", "MP4", "DOCX", "ZIP"]),
  metaLabel: z.string().min(1, "Add a short label (e.g. \"12 pages\", \"58 min\")"),
  description: z.string().min(10, "Add a short description (at least 10 characters)"),
  visibility: z.enum(["all", "plus-mentorship", "mentorship"]),
  status: z.enum(["Published", "Draft"]),
  fileLink: z.string().url("Enter a valid http(s) URL").or(z.literal("")),
  thumbnailUrl: z.string().url("Enter a valid image URL").or(z.string().regex(/^\/resources\/[a-z0-9._-]+$/i, "Use a valid PBT artwork path")).or(z.literal("")),
});
type EditorFormValues = z.infer<typeof editorSchema>;

function defaultValues(): EditorFormValues {
  return { title: "", category: "Template", fileType: "PDF", metaLabel: "", description: "", visibility: "all", status: "Draft", fileLink: "", thumbnailUrl: "" };
}

function buildResource(values: EditorFormValues, isNew: boolean, resourceId: string, existingEngagement?: string, existingFileUrl?: string, fileSource?: 'upload' | 'external'): AdminResource {
  return {
    id: isNew ? "" : resourceId,
    title: values.title,
    category: values.category,
    fileType: values.fileType,
    engagementLabel: existingEngagement ?? "New",
    status: values.status,
    description: values.description,
    visibility: values.visibility as ResourceVisibility,
    metaLabel: values.metaLabel,
    fileUrl: fileSource === "external" ? values.fileLink : (values.fileLink || existingFileUrl || ""),
    fileSource: values.fileLink ? "external" : fileSource,
    thumbnailUrl: values.thumbnailUrl,
  };
}

export function ResourceEditorView({ resourceId }: { resourceId: string }) {
  const isNew = resourceId === "new";
  const router = useRouter();
  const { toast } = useToast();
  const { data: resource, isLoading, isError, refetch } = useAdminResource(resourceId);
  const { mutate: saveResource, isPending } = useSaveResource();
  const { mutateAsync: uploadFile } = useUploadResourceFile();
  const { mutateAsync: uploadThumbnail } = useUploadResourceThumbnail();
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [pendingThumbnail, setPendingThumbnail] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState<string>("");

  const {
    register,
    handleSubmit,
    watch,
    control,
    reset,
    setValue,
    formState: { errors },
  } = useForm<EditorFormValues>({ resolver: zodResolver(editorSchema), defaultValues: defaultValues() });
  const watchedThumbnailUrl = watch("thumbnailUrl");

  useEffect(() => {
    if (resource) {
      reset({
        title: resource.title,
        category: resource.category,
        fileType: resource.fileType,
        metaLabel: resource.metaLabel,
        description: resource.description,
        visibility: resource.visibility,
        status: resource.status,
        fileLink: resource.fileSource === "external" ? resource.fileUrl : "",
        thumbnailUrl: resource.thumbnailUrl ?? "",
      });
    }
  }, [resource, reset]);

  useEffect(() => {
    if (!pendingThumbnail) { setThumbnailPreview(""); return; }
    const objectUrl = URL.createObjectURL(pendingThumbnail);
    setThumbnailPreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [pendingThumbnail]);

  async function afterSave(saved: AdminResource) {
    if (pendingThumbnail) {
      try {
        await uploadThumbnail({ resourceId: saved.id, file: pendingThumbnail });
      } catch {
        toast({ variant: "error", title: "Resource saved, but the cover image upload failed", description: "You can retry by editing the resource and uploading its cover image again." });
      }
    }
    if (pendingFile) {
      try {
        await uploadFile({ resourceId: saved.id, file: pendingFile });
      } catch {
        toast({ variant: "error", title: "Resource saved, but the file upload failed", description: "You can try uploading again from Edit Resource." });
      }
    }
  }

  function handleSave(values: EditorFormValues, forcedStatus: "Published" | "Draft") {
    saveResource(buildResource({ ...values, status: forcedStatus }, isNew, resourceId, resource?.engagementLabel, resource?.fileUrl, resource?.fileSource), {
      onSuccess: async (saved) => {
        await afterSave(saved);
        toast({
          variant: "success",
          title: isNew ? "Resource created" : "Resource updated",
          description: forcedStatus === "Published" ? "It's live in the resource library." : "Saved as a draft.",
        });
        router.push("/admin/resources");
      },
    });
  }

  if (!isNew && isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-56" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="h-96 lg:col-span-2 rounded-[var(--radius-card)]" />
          <Skeleton className="h-96 rounded-[var(--radius-card)]" />
        </div>
      </div>
    );
  }

  if (!isNew && (isError || !resource)) {
    return <ErrorState onRetry={() => refetch()} />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={isNew ? "Add Resource" : "Edit Resource"}
        description="Add or update a downloadable resource."
        backHref="/admin/resources"
        backLabel="Back to Resources"
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <Card className="lg:col-span-2">
          <h3 className="font-display text-lg font-semibold text-text-primary mb-5">Resource Details</h3>
          <div className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="title">Resource Title</Label>
              <Input id="title" {...register("title")} invalid={!!errors.title} />
              {errors.title && <p className="text-xs text-error">{errors.title.message}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <select
                  id="category"
                  {...register("category")}
                  className="flex h-11 w-full rounded-[var(--radius-input)] border border-border bg-white px-3.5 text-sm text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="fileType">File Type</Label>
                <select
                  id="fileType"
                  {...register("fileType")}
                  className="flex h-11 w-full rounded-[var(--radius-input)] border border-border bg-white px-3.5 text-sm text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                >
                  {FILE_TYPES.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="metaLabel">Meta Label</Label>
              <Input id="metaLabel" placeholder='e.g. "12 pages", "58 min", "Interactive"' {...register("metaLabel")} invalid={!!errors.metaLabel} />
              {errors.metaLabel && <p className="text-xs text-error">{errors.metaLabel.message}</p>}
            </div>

            <div className="space-y-3 rounded-xl border border-border p-4">
              <div className="space-y-1">
                <Label htmlFor="thumbnailUrl">Resource cover image</Label>
                <Input id="thumbnailUrl" placeholder="Paste a Bunny CDN or other HTTPS image URL" {...register("thumbnailUrl")} invalid={!!errors.thumbnailUrl} />
                {errors.thumbnailUrl && <p className="text-xs text-error">{errors.thumbnailUrl.message}</p>}
                <p className="text-xs text-text-muted">Paste an externally hosted image URL, or upload a JPG, PNG or WebP image. Uploaded images use the backend's configured storage provider.</p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-semibold text-text-primary hover:bg-slate-50">
                  <ImagePlus className="h-4 w-4" /> Upload cover image
                  <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(event) => setPendingThumbnail(event.target.files?.[0] ?? null)} />
                </label>
                {pendingThumbnail && <button type="button" onClick={() => setPendingThumbnail(null)} className="inline-flex items-center gap-1 text-xs text-text-muted hover:text-text-primary"><X className="h-3.5 w-3.5"/>Remove selected</button>}
                <button type="button" onClick={() => { setPendingThumbnail(null); setValue("thumbnailUrl", ""); }} className="text-xs font-medium text-red-600 hover:underline">Use default image</button>
              </div>
              <div className="relative aspect-video max-w-md overflow-hidden rounded-lg border border-border bg-slate-100">
                  <img src={thumbnailPreview || watchedThumbnailUrl || "/resources/default-resource.jpg"} alt="Resource cover preview" className="h-full w-full object-cover" />
                </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <textarea
                id="description"
                rows={4}
                className="flex w-full rounded-[var(--radius-input)] border border-border bg-white px-3.5 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                {...register("description")}
              />
              {errors.description && <p className="text-xs text-error">{errors.description.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="fileLink">Or paste an existing file/video URL</Label>
              <Input id="fileLink" placeholder="https://..." {...register("fileLink")} invalid={!!errors.fileLink} />
              {errors.fileLink && <p className="text-xs text-error">{errors.fileLink.message}</p>}
              <p className="text-xs text-text-muted">Use this for assets already hosted elsewhere. A pasted external URL is not private storage; access restrictions at that host still apply.</p>
            </div>
            <div className="space-y-2">
              <Label>Upload File (Bunny Storage / Stream when configured)</Label>
              <FileUploadDropzone existingFileName={resource?.fileUrl ? resource.fileUrl.split("/").pop() : undefined} onFileSelected={setPendingFile} />
              {resource?.fileUrl && <Button type="button" variant="secondary" size="sm" asChild><Link href={`/admin/resources/${resource.id}/preview`}>Preview currently attached file</Link></Button>}
            </div>
          </div>
        </Card>

        <div className="space-y-6">
          <Card>
            <h3 className="font-display text-base font-semibold text-text-primary mb-4">Visibility</h3>
            <Controller
              control={control}
              name="visibility"
              render={({ field }) => (
                <div className="space-y-3">
                  {[
                    { value: "all", label: "All tiers (Pathway, Plus, Masterplan Programme)" },
                    { value: "plus-mentorship", label: "Plus & Masterplan Programme only" },
                    { value: "mentorship", label: "Masterplan Programme only" },
                  ].map((option) => (
                    <label key={option.value} className="flex items-center gap-2.5 cursor-pointer select-none">
                      <input
                        type="radio"
                        checked={field.value === option.value}
                        onChange={() => field.onChange(option.value)}
                        className="h-4 w-4 accent-sky-600"
                      />
                      <span className="text-sm text-text-secondary">{option.label}</span>
                    </label>
                  ))}
                </div>
              )}
            />
          </Card>

          <Card>
            <h3 className="font-display text-base font-semibold text-text-primary mb-4">Status</h3>
            <Controller
              control={control}
              name="status"
              render={({ field }) => (
                <div className="space-y-3">
                  {(["Published", "Draft"] as const).map((option) => (
                    <label key={option} className="flex items-center gap-2.5 cursor-pointer select-none">
                      <input
                        type="radio"
                        checked={field.value === option}
                        onChange={() => field.onChange(option)}
                        className="h-4 w-4 accent-sky-600"
                      />
                      <span className="text-sm text-text-secondary">{option}</span>
                    </label>
                  ))}
                </div>
              )}
            />
          </Card>

          <div className="space-y-2.5">
            <Button className="w-full" disabled={isPending} onClick={handleSubmit((values) => handleSave(values, "Published"))}>
              {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              {isPending ? "Saving…" : "Save & Publish"}
            </Button>
            <Button
              variant="secondary"
              className="w-full"
              disabled={isPending}
              onClick={handleSubmit((values) => handleSave(values, "Draft"))}
            >
              <FileEdit className="h-4 w-4" />
              Save as Draft
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
