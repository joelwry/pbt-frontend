"use client";
import { useState } from "react";
import { Download, LogOut, Loader2, LockKeyhole } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog,DialogContent,DialogHeader,DialogTitle,DialogDescription,DialogTrigger,DialogClose } from "@/components/ui/dialog";
import { useCancelSubscription } from "@/features/subscription/hooks/use-subscription";
import type { SubscriptionSummary } from "@/features/subscription/types";
export function SubscriptionActionsCard({subscription,onCancelled}:{subscription:SubscriptionSummary;onCancelled:()=>void}){
 const[open,setOpen]=useState(false);const{mutate:cancel,isPending}=useCancelSubscription(()=>{setOpen(false);onCancelled();});
 return <Card><div className="space-y-2.5"><Button variant="secondary" className="w-full justify-start" onClick={()=>document.getElementById("billing-history")?.scrollIntoView({behavior:"smooth"})}><Download className="h-4 w-4"/>Download Invoices</Button>
 {!subscription.cancelled&&(subscription.canCancel?<Dialog open={open} onOpenChange={setOpen}><DialogTrigger asChild><Button variant="ghost" className="w-full justify-start text-error hover:text-error hover:bg-[#FEF2F2]">Cancel Subscription</Button></DialogTrigger><DialogContent><DialogHeader><DialogTitle>Cancel your membership?</DialogTitle><DialogDescription>You may cancel after your minimum commitment ends on {subscription.commitmentEndLabel}. Your access then continues until {subscription.nextBillingLabel}.</DialogDescription></DialogHeader><div className="flex items-center gap-3 mt-2"><DialogClose asChild><Button variant="secondary" className="flex-1">Keep Membership</Button></DialogClose><Button variant="danger" className="flex-1" disabled={isPending} onClick={()=>cancel()}>{isPending?<Loader2 className="h-4 w-4 animate-spin"/>:"Yes, Cancel"}</Button></div></DialogContent></Dialog>:<div className="rounded-lg bg-amber-50 p-3 text-xs text-amber-900"><p className="flex items-center gap-2 font-semibold"><LockKeyhole className="h-4 w-4"/>Minimum commitment until {subscription.commitmentEndLabel??"the date confirmed by support"}</p><p className="mt-1">Self-service cancellation will be available after this date. Upgrades remain available.</p></div>)}</div></Card>
}
