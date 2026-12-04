"use client";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MEMBERSHIP_BADGE } from "@/features/session/membership-badge";
import type { CurrentMember } from "@/features/session/types";

const AVATAR_COLORS = ["bg-orange-500", "bg-sky-600", "bg-emerald-600", "bg-violet-600", "bg-rose-600", "bg-amber-600"];

export function ProfileSummaryCard({ member }: { member: CurrentMember }) {
  const badge = MEMBERSHIP_BADGE[member.membershipTier];
  const colorIndex = member.id.split("").reduce((sum, char) => sum + char.charCodeAt(0), 0) % AVATAR_COLORS.length;
  return <Card className="text-center">
    <div className={`mx-auto flex h-20 w-20 items-center justify-center rounded-full text-2xl font-bold text-white ${AVATAR_COLORS[colorIndex]}`} aria-label={`${member.fullName} initials avatar`}>{member.initials}</div>
    <p className="font-display text-base font-semibold text-text-primary mt-3">{member.fullName}</p>
    <div className="mt-1.5 flex items-center justify-center"><Badge variant="orange">{badge.label}</Badge></div>
    <p className="text-xs text-text-muted mt-2">Client ID: {member.clientId}</p>
    <p className="mt-4 text-xs text-text-muted">Your initials are used as your profile avatar.</p>
  </Card>;
}
