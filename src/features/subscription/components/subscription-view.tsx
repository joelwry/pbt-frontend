"use client";

import { ErrorState } from "@/components/shared/error-state";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/providers/toast-provider";
import { useSubscription } from "@/features/subscription/hooks/use-subscription";
import { SubscriptionHeroCard } from "@/features/subscription/components/subscription-hero-card";
import { SubscriptionActionsCard } from "@/features/subscription/components/subscription-actions-card";
import { MembershipTiersGrid } from "@/features/subscription/components/membership-tiers-grid";
import { BillingHistoryTable } from "@/features/subscription/components/billing-history-table";
import { SubscriptionPageBanner } from "@/features/subscription/components/subscription-page-banner";

export function SubscriptionView() {
  const { data: subscription, isLoading, isError, refetch } = useSubscription();
  const { toast } = useToast();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <SubscriptionPageBanner />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="h-44 lg:col-span-2 rounded-[var(--radius-card)]" />
          <Card>
            <Skeleton className="h-32 w-full" />
          </Card>
        </div>
      </div>
    );
  }

  if (isError || !subscription) {
    return (
      <div className="space-y-6">
        <SubscriptionPageBanner />
        <ErrorState onRetry={() => refetch()} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <SubscriptionPageBanner />

      <SubscriptionHeroCard subscription={subscription} />

      <MembershipTiersGrid
        currentTier={subscription.tier}
        currentAmountLabel={subscription.amountLabel}
        currentBillingCycle={subscription.billingCycle}
      />

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_18rem] gap-6 items-start">
        <BillingHistoryTable />
        <SubscriptionActionsCard
          subscription={subscription}
          onCancelled={() => {
            toast({
              variant: "info",
              title: "Cancellation scheduled",
              description: `You'll keep access until ${subscription.nextBillingLabel}.`,
            });
          }}
        />
      </div>
    </div>
  );
}
