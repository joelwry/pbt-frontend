import { ResourcePreviewView } from "@/features/admin-resources/components/resource-preview-view";
export default async function AdminResourcePreviewPage({ params }: { params: Promise<{ resourceId: string }> }) { const { resourceId } = await params; return <ResourcePreviewView resourceId={resourceId} />; }
