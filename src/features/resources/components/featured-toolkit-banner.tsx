"use client";
import { useState } from "react";
import { Sparkles, Download, Loader2, PlayCircle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { FeaturedToolkit } from "@/features/resources/types";
import { resourcesRepository } from "@/features/resources/repositories/resources.repository";
export function FeaturedToolkitBanner({ toolkit }: { toolkit: FeaturedToolkit }, showDownloadAll: boolean = false) {
 const [pending,setPending]=useState(false);
 async function getDownload(){setPending(true);try{const url=await resourcesRepository.createAccessUrl(toolkit.id,true);window.location.assign(url);}finally{setPending(false);}}
 return <Card className="bg-linear-to-r from-navy-950 to-navy-900 border-none"><div className="flex items-center justify-between gap-4 flex-wrap"><div><span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-orange-500 mb-3"><Sparkles className="h-3 w-3"/>{toolkit.badgeLabel}</span><h3 className="font-display text-lg font-bold text-white">{toolkit.title}</h3><p className="text-sm text-white/70 mt-2 max-w-xl">{toolkit.description}</p></div>{showDownloadAll&&<Button onClick={getDownload} disabled={pending} className="bg-orange-500 hover:bg-[#d67e00] text-white shrink-0">{pending?<Loader2 className="h-4 w-4 animate-spin"/>:toolkit.streamVideo?<PlayCircle className="h-4 w-4"/>:<Download className="h-4 w-4"/>}{toolkit.streamVideo ? "Watch video" : "Download All"}</Button>}</div></Card>;
}
