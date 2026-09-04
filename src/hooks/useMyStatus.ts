"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthProvider";
import {
  fetchMyGymMemberships,
  fetchMyPurchasedPTPackages,
  type UserGymMembership,
  type UserPTPackage,
} from "@/lib/gym-commerce-api";
import { getThisWeekEnrollment } from "@/lib/train-api";
import type { EnrollmentSlot, TrainingEnrollment } from "@/lib/train-types";
import { isPTUser } from "@/lib/user-utils";

export type NextSlotInfo = {
  enrollmentId: number;
  slot: EnrollmentSlot;
  weekIndex: number;
  programTitle: string;
};

export type MyStatus = {
  loading: boolean;
  gym: UserGymMembership | null;
  ptPackages: UserPTPackage[];
  nextSlot: NextSlotInfo | null;
};

function currentWeekIndex(en: TrainingEnrollment): number {
  const start = new Date(en.start_date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  start.setHours(0, 0, 0, 0);
  const diffDays = Math.floor((today.getTime() - start.getTime()) / (24 * 60 * 60 * 1000));
  if (diffDays < 0) return 1;
  const week = Math.floor(diffDays / 7) + 1;
  return Math.min(Math.max(week, 1), en.weeks);
}

/** Aggregates gym membership, PT packages and this-week schedule so the UI can prioritize
 * a member's active plan instead of treating every logged-in user the same. */
export function useMyStatus(): MyStatus {
  const { user } = useAuth();
  const [gym, setGym] = useState<UserGymMembership | null>(null);
  const [ptPackages, setPtPackages] = useState<UserPTPackage[]>([]);
  const [nextSlot, setNextSlot] = useState<NextSlotInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const applicable = Boolean(user) && !isPTUser(user);

  useEffect(() => {
    if (!applicable) return;
    let cancelled = false;
    Promise.allSettled([
      fetchMyGymMemberships(),
      fetchMyPurchasedPTPackages(),
      getThisWeekEnrollment(),
    ]).then(([gymRes, ptRes, weekRes]) => {
      if (cancelled) return;
      setGym(gymRes.status === "fulfilled" ? gymRes.value.active ?? null : null);
      setPtPackages(
        ptRes.status === "fulfilled" ? (ptRes.value.data || []).filter((p) => p.status === "active") : [],
      );
      if (weekRes.status === "fulfilled" && weekRes.value) {
        const en = weekRes.value;
        const week = currentWeekIndex(en);
        const slot = en.slots
          .filter((s) => s.week_index === week)
          .find((s) => s.session_status !== "completed");
        setNextSlot(slot ? { enrollmentId: en.id, slot, weekIndex: week, programTitle: en.title } : null);
      } else {
        setNextSlot(null);
      }
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [applicable]);

  return { loading: applicable && loading, gym, ptPackages, nextSlot };
}
