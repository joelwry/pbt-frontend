import { useMutation } from "@tanstack/react-query";
import { renewSubscriptionService } from "@/features/renew-subscription/services/renew-subscription.service";
import type { MembershipTier } from "@/features/session/types";
export function useRenewSubscription() {
  return useMutation({ mutationFn: (input: { tier: MembershipTier; billingCycle: "monthly" | "annual" }) => renewSubscriptionService.renew(input.tier, input.billingCycle) });
}
