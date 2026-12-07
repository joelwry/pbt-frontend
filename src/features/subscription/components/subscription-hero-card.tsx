import { CalendarDays, Coins, Crown, UserRound, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { MEMBERSHIP_BADGE } from "@/features/session/membership-badge";
import type { SubscriptionSummary } from "@/features/subscription/types";

export function SubscriptionHeroCard({ subscription }: { subscription: SubscriptionSummary }) {
  const badge = MEMBERSHIP_BADGE[subscription.tier];
  const details = [
    { label: subscription.cancelled ? "Access Until" : "Next Billing", value: subscription.nextBillingLabel, icon: CalendarDays },
    { label: "Amount", value: subscription.amountLabel, icon: Coins },
    { label: "Client ID", value: subscription.clientId, icon: UserRound },
  ];
  return (
    <section className="relative overflow-hidden rounded-[2rem] border border-sky-400/50 bg-gradient-to-r from-[#0755B7] via-[#0755C7] to-[#082B72] p-5 text-white shadow-xl sm:p-7">
      <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full border-[30px] border-white/5" />
      <div className="relative grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_repeat(3,minmax(0,1fr))] lg:items-center lg:gap-0">
        <div className="min-w-0 lg:pr-5">
          <Badge className="mb-3 border-0 bg-amber-300 text-navy-950"><Crown className="mr-1 h-3.5 w-3.5"/>Your Membership</Badge>
          <h2 className="font-display text-2xl font-extrabold sm:text-3xl">PBT {badge.label}</h2>
          <p className="mt-2 text-sm text-white/80">{subscription.contractLabel}</p>
          <p className="mt-1 text-xs text-white/75">Commitment ends {subscription.commitmentEndLabel}</p>
          <span className="mt-3 inline-flex rounded-full bg-emerald-500 px-4 py-1.5 text-sm font-bold text-white">● {subscription.cancelled ? "Cancellation scheduled" : "Active"}</span>
          {subscription.cancelled && <p className="mt-2 flex items-center gap-1 text-xs text-amber-100"><AlertCircle className="h-3.5 w-3.5"/>Access continues until the paid period ends.</p>}
        </div>
        {details.map(({ label, value, icon: Icon }) => <div key={label} className="flex min-w-0 items-center gap-3 border-t border-white/20 pt-4 lg:min-h-28 lg:flex-col lg:justify-center lg:border-l lg:border-t-0 lg:px-3 lg:pt-0 lg:text-center">
          <Icon className="h-7 w-7 shrink-0 text-white"/>
          <div className="min-w-0"><p className="text-xs font-semibold text-white/70">{label}</p><p className="mt-1 break-words text-sm font-bold text-white">{value}</p></div>
        </div>)}
      </div>
    </section>
  );
}
