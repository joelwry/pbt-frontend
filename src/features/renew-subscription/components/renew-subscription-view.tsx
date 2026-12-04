"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, CreditCard, Loader2, ShieldCheck } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { BrandMark } from "@/components/shared/brand-mark";
import { useAuth } from "@/providers/auth-provider";
import { useToast } from "@/providers/toast-provider";
import { useRenewSubscription } from "@/features/renew-subscription/hooks/use-renew-subscription";
import { usePricing } from "@/features/pricing/hooks/use-pricing";
import { formatAmount } from "@/features/pricing/services/pricing.service";
import { MEMBERSHIP_TIERS } from "@/features/membership/tiers";
import { z } from "zod";
const schema=z.object({billingCycle:z.enum(["monthly","annual"]),agreed:z.boolean().refine(Boolean,"Please agree to the minimum commitment")});
export function RenewSubscriptionView(){
 const{member,logout}=useAuth();const router=useRouter();const{toast}=useToast();const{mutate,isPending}=useRenewSubscription();const{data:pricing,isLoading}=usePricing();const isActive=member?.subscriptionStatus==="active";const [cycle,setCycle]=React.useState<"monthly"|"annual">("monthly");const[agreed,setAgreed]=React.useState(false);
 useEffect(()=>{if(isActive)router.replace("/dashboard")},[isActive,router]);
 if(!member||isActive)return <div className="min-h-screen grid place-items-center"><Loader2 className="animate-spin"/></div>;
 const tier=member.membershipTier;const months=cycle==="annual"?12:tier==="Pathway"?3:tier==="Plus"?6:12;
 const start=()=>{const parsed=schema.safeParse({billingCycle:cycle,agreed});if(!parsed.success){toast({variant:"error",title:"Agreement required",description:"Please confirm the minimum commitment before checkout."});return;}mutate({tier,billingCycle:cycle,agreedToMinimumTerm:agreed},{onSuccess:s=>window.location.href=s.checkoutUrl,onError:()=>toast({variant:"error",title:"Couldn’t start checkout",description:"Please try again or contact support."})})};
 return <div className="min-h-screen bg-background flex flex-col items-center justify-center px-6 py-14"><div className="flex items-center gap-3 mb-8"><BrandMark size={36}/><p>Property Business<br/>Training</p></div><Card className="w-full max-w-lg"><div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-amber-100 text-amber-800"><AlertTriangle/></div><h1 className="text-center mt-4 text-xl font-bold">Your membership has expired</h1><p className="text-center text-sm text-text-muted mt-2">Renew PBT {MEMBERSHIP_TIERS[tier].label} to restore access.</p><div className="mt-6 flex items-center justify-between rounded-xl bg-[#F5F8FA] p-4"><Badge variant="outline">{MEMBERSHIP_TIERS[tier].label}</Badge><div className="text-right">{isLoading?<Skeleton className="h-7 w-20"/>:<p className="text-xl font-bold">{formatAmount(pricing?.[tier][cycle]??0)}</p>}<p className="text-xs">+ VAT/{cycle==="annual"?"year":"month"}</p></div></div>
 <div className="mt-4 grid grid-cols-2 rounded-lg border p-1">{(["monthly","annual"] as const).map(v=><button type="button" key={v} onClick={()=>{setCycle(v);setAgreed(false)}} aria-pressed={cycle===v} className={`rounded-md p-2 capitalize ${cycle===v?"bg-navy-900 text-white":""}`}>{v}</button>)}</div><div className="mt-3 rounded-lg bg-sky-50 p-3 text-sm"><b>Minimum commitment: {months} months.</b><p className="text-xs mt-1">{cycle==="annual"?"Annual plan: 12 months.":tier==="Pathway"?"Pathway monthly: 3 months.":tier==="Plus"?"Plus monthly: 6 months.":"Mentorship monthly: 12 months."}</p></div><label className="mt-4 flex items-start gap-3 text-sm"><input className="mt-1" type="checkbox" checked={agreed} onChange={e=>setAgreed(e.target.checked)}/>I understand and agree to the minimum commitment of {months} months.</label><Button className="mt-5 w-full" onClick={start} disabled={isPending||!agreed}>{isPending?<Loader2 className="animate-spin"/>:<CreditCard/>}{isPending?"Redirecting to Stripe…":"Renew with Stripe Checkout"}</Button><p className="mt-3 flex justify-center gap-2 text-xs text-text-muted"><ShieldCheck className="h-4 w-4"/>Secure payments by Stripe</p><button onClick={logout} className="mt-5 w-full text-sm">Log out instead</button></Card></div>
}
import React from "react";
