"use client";

import { useEffect, useState } from "react";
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
import { MEMBERSHIP_TIERS, TIER_ORDER } from "@/features/membership/tiers";
import type { MembershipTier } from "@/features/session/types";

const TERMS: Record<MembershipTier, number> = { Pathway: 6, Plus: 6, Mentorship: 12 };

export function RenewSubscriptionView() {
  const { member, logout } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const { mutate, isPending } = useRenewSubscription();
  const { data: pricing, isLoading: pricingLoading } = usePricing();
  const isActive = member?.subscriptionStatus === "active";
  const [selectedTier, setSelectedTier] = useState<MembershipTier | null>(null);
  const tier = selectedTier ?? member?.membershipTier ?? "Pathway";
  const [billingCycle, setBillingCycle] = useState<"monthly" | "annual">("monthly");
  const [acceptedCommitment, setAcceptedCommitment] = useState(false);
  const renewalMonths = billingCycle === "annual" ? 12 : TERMS[tier];

  useEffect(() => { if (isActive) router.replace("/dashboard"); }, [isActive, router]);

  if (!member || isActive) return <div className="flex min-h-screen items-center justify-center bg-background"><Loader2 className="h-6 w-6 animate-spin text-sky-600" /></div>;

  const tierDef = MEMBERSHIP_TIERS[tier];
  const price = pricing?.[tier]?.[billingCycle] ?? 0;
  const initialCharge = billingCycle === "monthly" ? price * renewalMonths : price;
  function handleRenew() {
    if (!acceptedCommitment) return;
    mutate({ tier, billingCycle }, {
      onSuccess: (session) => { window.location.href = session.checkoutUrl; },
      onError: () => toast({ variant: "error", title: "Couldn't start checkout", description: "Please try again, or contact support if this keeps happening." }),
    });
  }

  return <div className="min-h-screen bg-background px-5 py-10 sm:px-6 sm:py-14">
    <div className="mx-auto flex max-w-2xl items-center justify-center gap-3"><BrandMark size={36} className="border border-border"/><p className="font-display text-sm font-bold leading-tight text-text-primary">Property Business<br/>Training</p></div>
    <Card className="mx-auto mt-8 w-full max-w-2xl rounded-3xl p-6 sm:p-8">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FEF3C7] text-[#B45309]"><AlertTriangle className="h-6 w-6"/></div>
      <h1 className="mt-4 text-center font-display text-2xl font-bold text-text-primary">Your membership needs renewing</h1>
      <p className="mx-auto mt-2 max-w-lg text-center text-sm leading-relaxed text-text-muted">Choose the membership tier and billing frequency you would like to continue with. Your access will resume after Stripe confirms payment.</p>
      <div className="mt-7 space-y-2"><p className="text-sm font-semibold text-text-primary">Select membership tier</p><div className="grid grid-cols-1 gap-2 sm:grid-cols-3">{TIER_ORDER.map((option) => <button key={option} type="button" onClick={() => {setSelectedTier(option);setAcceptedCommitment(false);}} className={`rounded-xl border p-3 text-left transition ${tier === option ? "border-sky-600 bg-sky-50 ring-1 ring-sky-200" : "border-border bg-white hover:border-sky-300"}`}><span className="block text-sm font-bold text-text-primary">{MEMBERSHIP_TIERS[option].label}</span><span className="mt-1 block text-xs text-text-muted">{TERMS[option]} months monthly</span></button>)}</div></div>
      <div className="mt-5 space-y-2"><p className="text-sm font-semibold text-text-primary">Billing frequency</p><div className="grid grid-cols-2 gap-2"><button type="button" onClick={() => {setBillingCycle("monthly");setAcceptedCommitment(false);}} className={`rounded-xl border px-4 py-3 text-sm font-semibold ${billingCycle === "monthly" ? "border-sky-600 bg-sky-50 text-sky-900" : "border-border text-text-secondary"}`}>Monthly</button><button type="button" onClick={() => {setBillingCycle("annual");setAcceptedCommitment(false);}} className={`rounded-xl border px-4 py-3 text-sm font-semibold ${billingCycle === "annual" ? "border-sky-600 bg-sky-50 text-sky-900" : "border-border text-text-secondary"}`}>Annual · upfront</button></div></div>
      <div className="mt-5 flex items-center justify-between rounded-xl border border-border bg-[#F5F8FA] px-4 py-4"><div><Badge variant="outline">{tierDef.label}</Badge><p className="mt-2 text-xs text-text-muted">{billingCycle === "annual" ? "12-month commitment · annual upfront" : `Minimum ${renewalMonths}-month commitment`}</p></div><div className="text-right">{pricingLoading ? <Skeleton className="ml-auto h-7 w-20"/> : <p className="font-display text-2xl font-bold text-text-primary">{formatAmount(price)}</p>}<p className="text-xs text-text-muted">+ VAT/{billingCycle === "monthly" ? "month base rate" : "year"}</p><p className="mt-1 text-xs font-semibold text-sky-800">{pricingLoading ? "" : `${formatAmount(initialCharge)} + VAT upfront`}</p></div></div>
      <label className="mt-6 flex cursor-pointer items-start gap-3 text-sm text-text-secondary"><input type="checkbox" checked={acceptedCommitment} onChange={(e) => setAcceptedCommitment(e.target.checked)} className="mt-1 h-4 w-4 accent-sky-600"/><span>I have read and agree to the <strong>{renewalMonths}-month minimum commitment</strong> for the selected plan and billing frequency.</span></label>
      <Button size="lg" className="mt-4 w-full" onClick={handleRenew} disabled={isPending || !acceptedCommitment || pricingLoading || price <= 0}>{isPending ? <Loader2 className="h-4 w-4 animate-spin"/> : <CreditCard className="h-4 w-4"/>}{isPending ? "Redirecting to Stripe…" : "Continue to secure checkout"}</Button>
      <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-text-muted"><ShieldCheck className="h-3.5 w-3.5"/>Payments are processed securely by Stripe.</p>
      <button onClick={logout} className="mt-6 w-full text-center text-sm text-text-muted hover:text-text-primary">Log out instead</button>
    </Card>
  </div>;
}
