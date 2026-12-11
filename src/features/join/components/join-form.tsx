"use client";

import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSearchParams } from "next/navigation";
import { Check, ArrowRight, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { joinSchema, type JoinFormValues } from "@/features/join/join-schema";
import { joinRepository, getJoinErrorMessage } from "@/features/join/repositories/join.repository";
import { usePricing } from "@/features/pricing/hooks/use-pricing";
import { formatAmount } from "@/features/pricing/services/pricing.service";
import { MEMBERSHIP_TIERS, TIER_ORDER } from "@/features/membership/tiers";

export function JoinForm() {
  const searchParams = useSearchParams();
  const referralCode = searchParams.get("ref") ?? undefined;
  const preselectedTier = searchParams.get("tier");
  const { data: pricing, isLoading: pricingLoading } = usePricing();

  const [isPending, setIsPending] = useState(false);
  const [acceptedCommitment, setAcceptedCommitment] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useForm<JoinFormValues>({
    resolver: zodResolver(joinSchema),
    defaultValues: {
      fullName: "",
      email: "",
      tier: TIER_ORDER.includes(preselectedTier as never) ? (preselectedTier as JoinFormValues["tier"]) : "Plus",
      billingCycle: "monthly",
    },
  });

  const selectedTier = watch("tier");
  const billingCycle = watch("billingCycle");

  function termMonths(tier: JoinFormValues['tier'], cycle: JoinFormValues['billingCycle']) { return cycle === 'annual' ? 12 : tier === 'Pathway' ? 6 : tier === 'Plus' ? 6 : 12; }
  const minimumMonths = termMonths(selectedTier, billingCycle);
  const selectedBasePrice = pricing?.[selectedTier]?.[billingCycle] ?? 0;
  const initialCharge = billingCycle === "monthly" ? selectedBasePrice * minimumMonths : selectedBasePrice;

  async function onSubmit(values: JoinFormValues) {
    if (!acceptedCommitment) { setFormError('Please confirm you agree to the minimum commitment before checkout.'); return; }
    setFormError(null);
    setIsPending(true);
    try {
      const { data } = await joinRepository.createSignupCheckout(values, referralCode);
      window.location.href = data.checkoutUrl;
    } catch (error) {
      setFormError(getJoinErrorMessage(error));
      setIsPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
      {formError && (
        <div role="alert" className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-3 text-sm text-[#B91C1C]">
          {formError}
        </div>
      )}

      <div>
        <Label>Choose your membership</Label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-2">
          {TIER_ORDER.map((tier) => {
            const def = MEMBERSHIP_TIERS[tier];
            const isSelected = selectedTier === tier;
            return (
              <button
                key={tier}
                type="button"
                onClick={() => { setValue("tier", tier); setAcceptedCommitment(false); }}
                className={cn(
                  "text-left rounded-xl border-2 px-4 py-3.5 transition-colors",
                  isSelected ? "border-orange-500 bg-orange-tint" : "border-border hover:border-sky-300"
                )}
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-text-primary">{def.label}</p>
                  {isSelected && <Check className="h-4 w-4 text-orange-600" />}
                </div>
                <p className="text-xs text-text-muted mt-1">
                  {pricingLoading ? "…" : `${formatAmount(pricing?.[tier].monthly ?? 0)}/month`}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between rounded-xl bg-[#F5F8FA] px-4 py-3">
        <div>
          <p className="text-sm font-semibold text-text-primary">Bill annually</p>
          {pricingLoading ? (
            <Skeleton className="h-4 w-32 mt-1" />
          ) : (
            <p className="text-xs text-text-muted mt-0.5">
              {billingCycle === "annual"
                ? `${formatAmount(pricing?.[selectedTier].annual ?? 0)} + VAT/year (2 months free)`
                : `${formatAmount(pricing?.[selectedTier].monthly ?? 0)} + VAT/month`}
            </p>
          )}
        </div>
        <Controller
          control={control}
          name="billingCycle"
          render={({ field }) => (
            <Switch
              checked={field.value === "annual"}
              onCheckedChange={(checked) => { field.onChange(checked ? "annual" : "monthly"); setAcceptedCommitment(false); }}
            />
          )}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="fullName">Full Name</Label>
        <Input id="fullName" placeholder="Jane Doe" autoComplete="name" invalid={!!errors.fullName} {...register("fullName")} />
        {errors.fullName && <p className="text-xs text-error">{errors.fullName.message}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">Email Address</Label>
        <Input id="email" type="email" placeholder="you@email.com" autoComplete="email" invalid={!!errors.email} {...register("email")} />
        {errors.email && <p className="text-xs text-error">{errors.email.message}</p>}
      </div>

      <div className="rounded-xl border border-sky-100 bg-sky-50 px-4 py-3 text-sm text-sky-950">
        <p className="font-semibold">First payment: {pricingLoading ? "calculating…" : `${formatAmount(initialCharge)} + VAT`}</p>
        <p className="mt-1 text-xs">{billingCycle === "monthly" ? `The minimum ${minimumMonths}-month commitment is collected upfront. Your subscription then renews every ${minimumMonths} months at the current monthly rate.` : "Annual membership is paid upfront and renews annually."}</p>
      </div>

      <label className="flex items-start gap-3 rounded-xl border border-border p-4 text-sm text-text-secondary">
        <input type="checkbox" checked={acceptedCommitment} onChange={(e) => setAcceptedCommitment(e.target.checked)} className="mt-1 h-4 w-4 accent-sky-600" required />
        <span>I understand that {selectedTier} {billingCycle} billing has a minimum commitment of {minimumMonths} months. I agree to this commitment before proceeding to checkout.</span>
      </label>

      <Button type="submit" size="lg" className="w-full" disabled={isPending || pricingLoading || initialCharge <= 0}>
        {isPending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Redirecting to Stripe…
          </>
        ) : (
          <>
            Continue to Payment
            <ArrowRight className="h-4 w-4" />
          </>
        )}
      </Button>
    </form>
  );
}
