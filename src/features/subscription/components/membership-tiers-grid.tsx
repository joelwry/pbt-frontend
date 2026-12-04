"use client";

import { useState } from "react";
import { Check, Loader2, ArrowUpRight, ArrowDownRight } from "lucide-react";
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
const MINIMUM_CONTRACT_CYCLE: Partial<Record<MembershipTier, BillingCycle>> = { Plus: "annual", Mentorship: "annual" };

export function MembershipTiersGrid({ currentTier, currentAmountLabel }: { currentTier: MembershipTier; currentAmountLabel: string }) {
  const { toast } = useToast();
  const { mutate, isPending, variables } = useChangeTierCheckout();
  const { data: pricing, isLoading: pricingLoading } = usePricing();
  const [cycles, setCycles] = useState<Partial<Record<MembershipTier, BillingCycle>>>({ Plus: "annual", Mentorship: "annual", Pathway: "monthly" });

  function handleSwitchTier(tier: MembershipTier) {
    const billingCycle = cycles[tier] ?? MINIMUM_CONTRACT_CYCLE[tier] ?? "monthly";
    mutate({ tier, billingCycle }, {
      onSuccess: (checkoutUrl) => { window.location.href = checkoutUrl; },
      onError: () => toast({ variant: "error", title: "Couldn't start checkout", description: "Please try again, or contact support if this keeps happening." }),
    });
  }

  return <div>
    <h3 className="font-display text-lg font-semibold text-text-primary mb-4">Membership Tiers</h3>
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {TIER_ORDER.map((tier) => {
        const def = MEMBERSHIP_TIERS[tier];
        const isCurrent = tier === currentTier;
        const isUpgrade = TIER_ORDER.indexOf(tier) > TIER_ORDER.indexOf(currentTier);
        const cycle = cycles[tier] ?? MINIMUM_CONTRACT_CYCLE[tier] ?? "monthly";
        const amount = pricing?.[tier][cycle] ?? 0;
        const isPendingThisTier = isPending && variables?.tier === tier;
        return <Card key={tier} className={cn("flex flex-col min-w-0", isCurrent && "border-2 border-orange-500")}>
          {isCurrent && <Badge variant="orange" className="mb-3 self-start">Current Plan</Badge>}
          <Badge variant={isCurrent ? "sky" : "outline"} className="mb-3 self-start">{def.label}</Badge>
          {isCurrent ? <><p className="font-display text-2xl font-bold text-text-primary">{currentAmountLabel}</p><p className="text-xs text-text-muted mt-0.5">Your current rate</p></> : pricingLoading ? <Skeleton className="h-8 w-24" /> : <>
            <p className="font-display text-2xl font-bold text-text-primary">{formatAmount(amount)}</p>
            <p className="text-xs text-text-muted mt-0.5">+ VAT/{cycle === "annual" ? "year" : "month"} at today&apos;s price</p>
            <div className="mt-3 grid grid-cols-2 rounded-lg border border-border p-1" role="group" aria-label={`${def.label} billing duration`}>
              {(["monthly", "annual"] as const).map((option) => {
                const contractCycle = MINIMUM_CONTRACT_CYCLE[tier];
                const disabled = Boolean(contractCycle && option === "monthly");
                return <button key={option} type="button" disabled={disabled} onClick={() => setCycles((current) => ({ ...current, [tier]: option }))}
                  className={cn("rounded-md px-2 py-1.5 text-xs font-semibold capitalize", cycle === option ? "bg-navy-900 text-white" : "text-text-secondary", disabled && "cursor-not-allowed opacity-45")}
                  aria-pressed={cycle === option} title={disabled ? `${tier} has a minimum contract; annual billing is available here` : undefined}>{option}</button>;
              })}
            </div>
            {MINIMUM_CONTRACT_CYCLE[tier] && <p className="mt-2 text-xs text-text-muted">{tier === "Plus" ? "6-month minimum contract" : "12-month minimum contract"}. Choose annual billing to start checkout.</p>}
          </>}
          <p className="text-xs text-text-muted mt-3">{def.contractLabel}</p>
          <ul className="space-y-2 mt-4 flex-1">{def.features.map((feature) => <li key={feature} className="flex items-start gap-2 text-sm text-text-secondary"><Check className="h-4 w-4 text-sky-600 shrink-0 mt-0.5" />{feature}</li>)}</ul>
          {!isCurrent && <Button variant="secondary" size="sm" className="w-full mt-5" onClick={() => handleSwitchTier(tier)} disabled={isPending || Boolean(MINIMUM_CONTRACT_CYCLE[tier] && cycle !== "annual")}>
            {isPendingThisTier ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : isUpgrade ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
            {isPendingThisTier ? "Redirecting to Stripe…" : isUpgrade ? `Upgrade to ${def.label}` : `Switch to ${def.label}`}
          </Button>}
        </Card>;
      })}
    </div>
  </div>;
}
