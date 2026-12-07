import { apiClient } from "@/lib/api-client";
import type { ApiSuccess } from "@/types/api";
import type { MembershipTier } from "@/features/session/types";
import type { RenewalCheckoutSession } from "@/features/renew-subscription/types";

export const renewSubscriptionRepository = {
  async createCheckoutSession(tier: MembershipTier, billingCycle: "monthly" | "annual"): Promise<ApiSuccess<RenewalCheckoutSession>> {
    const { data } = await apiClient.post<ApiSuccess<RenewalCheckoutSession>>("/billing/checkout-session", {
      tier, billingCycle, acceptedMinimumCommitment: true,
    });
    return data;
  },
};
