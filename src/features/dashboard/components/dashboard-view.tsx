"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { ErrorState } from "@/components/shared/error-state";
import { useDashboard } from "@/features/dashboard/hooks/use-dashboard";
import { useCurrentMember } from "@/features/session/hooks/use-current-member";
import { DashboardSkeleton } from "@/features/dashboard/components/dashboard-skeleton";
import { StatsRow } from "@/features/dashboard/components/stats-row";
import { RoadmapProgressCard } from "@/features/dashboard/components/roadmap-progress-card";
import { ContinueLearningCard } from "@/features/dashboard/components/continue-learning-card";
import { QuickAccessGrid } from "@/features/dashboard/components/quick-access-grid";
import { WorkshopsPromoCard } from "@/features/dashboard/components/workshops-promo-card";
import { UpcomingEventsCard } from "@/features/dashboard/components/upcoming-events-card";
import { CommunityActivityCard } from "@/features/dashboard/components/community-activity-card";
import { ConnectWithPbtCard } from "@/features/dashboard/components/connect-with-pbt-card";
import { FacebookGroupPromoCard } from "@/features/dashboard/components/facebook-group-promo-card";

export function DashboardView() {
  const { data, isLoading, isError, refetch } = useDashboard();
  const { data: member } = useCurrentMember();
  const [greeting, setGreeting] = useState<{ title: string; description: string } | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const hour = new Date().getHours();
      const firstName = member?.fullName.split(" ")[0] ?? "there";
      if (hour >= 5 && hour < 12) setGreeting({ title: `Good morning, ${firstName}!`, description: "You’re going to have a great day. Let’s make progress on your property business." });
      else if (hour >= 12 && hour < 17) setGreeting({ title: `Good afternoon, ${firstName}!`, description: "Keep building momentum. Your next step is waiting for you." });
      else if (hour >= 17 && hour < 22) setGreeting({ title: `Good evening, ${firstName}!`, description: "A little progress today can make a big difference tomorrow." });
      else setGreeting({ title: `Working late, ${firstName}?`, description: "Hope you’re not burning it at both ends. Take a moment to look after yourself, too." });
    }, 0);
    return () => window.clearTimeout(timer);
  }, [member?.fullName]);

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  if (isError || !data) {
    return (
      <div className="space-y-6">
        <PageHeader title="Dashboard" description="Let's keep building your property business and legacy." />
        <ErrorState onRetry={() => refetch()} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={greeting?.title ?? `Welcome back, ${member?.fullName.split(" ")[0] ?? data.memberFirstName}!`}
        description={greeting?.description ?? "Let's keep building your property business and legacy."}
      />

      <StatsRow stats={data.stats} />

      <WorkshopsPromoCard promo={data.workshopsPromo} memberTier={member?.membershipTier ?? "Pathway"} />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        <div className="xl:col-span-2 space-y-6">
          <RoadmapProgressCard progress={data.roadmapProgress} />
          <ContinueLearningCard lesson={data.continueLearning} />
          <QuickAccessGrid tiles={data.quickAccess} />
        </div>

        <div className="space-y-6">
          <UpcomingEventsCard events={data.upcomingEvents} />
          <FacebookGroupPromoCard />
          <CommunityActivityCard items={data.communityActivity} />
          <ConnectWithPbtCard />
        </div>
      </div>
    </div>
  );
}
