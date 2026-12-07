"use client";

import { useState } from "react";
import { Check, Loader2, ArrowUpRight, ArrowDownRight, Star, House, Rocket, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/providers/toast-provider";
import { useChangeTierCheckout } from "@/features/subscription/hooks/use-subscription";
import { usePricing } from "@/features/pricing/hooks/use-pricing";
import { formatAmount } from "@/features/pricing/services/pricing.service";
import { MEMBERSHIP_TIERS, TIER_ORDER } from "@/features/membership/tiers";
import type { MembershipTier } from "@/features/session/types";

type BillingCycle = "monthly" | "annual";
const TERM_MONTHS: Record<MembershipTier, number> = { Pathway: 4, Plus: 6, Mentorship: 12 };
const TIER_ICONS = { Pathway: House, Plus: Rocket, Mentorship: Trophy } as const;
const TIER_ICON_STYLES = { Pathway: "bg-sky-100 text-sky-700", Plus: "bg-violet-100 text-violet-700", Mentorship: "bg-amber-100 text-amber-700" } as const;

export function MembershipTiersGrid({
  currentTier,
  currentAmountLabel,
  currentBillingCycle,
}: {
  currentTier: MembershipTier;
  /** Existing Stripe contract rate. This can differ from the current catalogue price. */
  currentAmountLabel: string;
  currentBillingCycle?: BillingCycle;
}) {
  const { toast } = useToast();
  const { mutate, isPending, variables } = useChangeTierCheckout();
  const { data: pricing, isLoading: pricingLoading } = usePricing();
  const [billingCycle, setBillingCycle] = useState<BillingCycle>(currentBillingCycle ?? "monthly");

  function handleSwitchTier(tier: MembershipTier) {
    const months = billingCycle === "annual" ? 12 : TERM_MONTHS[tier];
    const period = billingCycle === "annual" ? "annual upfront billing" : `monthly billing with a ${months}-month minimum commitment`;
    if (!window.confirm(`Continue with ${MEMBERSHIP_TIERS[tier].label} on ${period}? You will review the payment on Stripe before completing the change.`)) return;
    mutate({ tier, billingCycle }, {
      onSuccess: (checkoutUrl) => { window.location.href = checkoutUrl; },
      onError: () => toast({ variant: "error", title: "Couldn't start checkout", description: "Please try again, or contact support if this keeps happening." }),
    });
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-xl font-bold text-text-primary">Membership Tiers</h3>
          <p className="text-sm text-text-muted mt-1">Compare your membership and available upgrade options.</p>
        </div>
        <div className="inline-flex rounded-full border border-border bg-white p-1 shadow-sm" role="group" aria-label="Billing frequency">
          <button type="button" onClick={() => setBillingCycle("monthly")} className={cn("rounded-full px-4 py-2 text-sm font-semibold transition", billingCycle === "monthly" ? "bg-navy-900 text-white" : "text-text-secondary hover:bg-slate-50")}>Monthly</button>
          <button type="button" onClick={() => setBillingCycle("annual")} className={cn("rounded-full px-4 py-2 text-sm font-semibold transition", billingCycle === "annual" ? "bg-navy-900 text-white" : "text-text-secondary hover:bg-slate-50")}>Annual</button>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
        {TIER_ORDER.map((tier) => {
          const def = MEMBERSHIP_TIERS[tier];
          const isCurrent = tier === currentTier;
          const isCurrentSelection = isCurrent && (!currentBillingCycle || billingCycle === currentBillingCycle);
          const isPendingThisTier = isPending && variables?.tier === tier && variables?.billingCycle === billingCycle;
          const price = pricing?.[tier]?.[billingCycle] ?? 0;
          const months = billingCycle === "annual" ? 12 : TERM_MONTHS[tier];
          const isPopular = tier === "Plus";
          const TierIcon = TIER_ICONS[tier];
          return (
            <Card key={tier} className={cn("relative flex h-full min-w-0 flex-col overflow-hidden rounded-3xl border bg-white p-5 shadow-sm", isCurrent ? "border-sky-500 ring-2 ring-sky-100" : isPopular ? "border-amber-400 ring-1 ring-amber-100" : "border-border")}>
              {isPopular && <div className="absolute -top-px left-1/2 -translate-x-1/2 rounded-b-xl bg-navy-900 px-4 py-1.5 text-xs font-bold text-white"><Star className="mr-1 inline h-3.5 w-3.5 fill-amber-300 text-amber-300"/>Most Popular</div>}
              <div className={cn("mb-4 flex items-start justify-between gap-2", isPopular && "mt-5")}>
                <div className="min-w-0">
                  <h4 className="font-display text-lg font-bold text-navy-950">{def.label}</h4>
                  {isCurrent && <Badge variant="orange" className="mt-2">Current Plan</Badge>}
                </div>
                <span className={cn("flex h-14 w-14 shrink-0 items-center justify-center rounded-full", TIER_ICON_STYLES[tier])}><TierIcon className="h-7 w-7"/></span>
              </div>
              {pricingLoading ? <Skeleton className="h-10 w-28"/> : <>
                <p className="font-display text-5xl font-extrabold tracking-tight text-navy-950">{formatAmount(price)}</p>
                <p className="mt-1 text-sm font-semibold text-navy-900">+ VAT/{billingCycle === "monthly" ? "month (base rate)" : "year"}</p>
                <p className="mt-1 text-xs text-text-muted">{billingCycle === "monthly" ? `£${(price * months).toLocaleString("en-GB")} + VAT charged upfront every ${months} months` : "Annual fee paid upfront"}</p>
              </>}
              {isCurrent && <p className="mt-2 rounded-lg bg-sky-50 px-3 py-2 text-xs text-sky-900">Your existing subscription rate: <strong>{currentAmountLabel}</strong></p>}
              <div className="my-4 border-y border-border py-3 text-sm font-medium text-navy-900">{billingCycle === "annual" ? "12-month commitment · annual upfront payment" : `Minimum ${months}-month contract`}</div>
              <ul className="mb-6 flex-1 space-y-3">
                {def.features.map((feature) => <li key={feature} className="flex min-w-0 items-start gap-2 text-sm text-text-secondary"><Check className="mt-0.5 h-4 w-4 shrink-0 text-sky-600"/><span>{feature}</span></li>)}
              </ul>
              {isCurrentSelection ? <Button variant="secondary" className="mt-auto w-full" disabled>Current plan</Button> : <Button variant={isPopular ? "premium" : "secondary"} size="lg" className="mt-auto w-full min-w-0" onClick={() => handleSwitchTier(tier)} disabled={isPending || pricingLoading}>
                {isPendingThisTier ? <Loader2 className="h-4 w-4 animate-spin"/> : TIER_ORDER.indexOf(tier) > TIER_ORDER.indexOf(currentTier) ? <ArrowUpRight className="h-4 w-4"/> : <ArrowDownRight className="h-4 w-4"/>}
                <span className="truncate">{isPendingThisTier ? "Redirecting…" : isCurrent ? `Switch to ${billingCycle === "annual" ? "Annual" : "Monthly"}` : `${tier === "Mentorship" ? "Upgrade to Masterplan" : `Switch to ${def.label}`}`}</span>
              </Button>}
            </Card>
          );
        })}
      </div>
      <p className="text-xs text-text-muted">Prices shown are today&apos;s catalogue prices and exclude VAT. Existing members may have a different agreed rate, which remains unchanged unless a new checkout is completed.</p>
    </section>
  );
}
