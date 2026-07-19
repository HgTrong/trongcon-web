"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/context/AuthProvider";
import { fetchSavedWorkoutIds, saveWorkout, unsaveWorkout } from "@/lib/saved-workouts-api";

type SavedWorkoutsContextValue = {
  savedIds: Set<number>;
  loading: boolean;
  isSaved: (workoutId: number) => boolean;
  toggle: (workoutId: number) => Promise<boolean>;
  refresh: () => Promise<void>;
};

const SavedWorkoutsContext = createContext<SavedWorkoutsContextValue | null>(null);

export function SavedWorkoutsProvider({ children }: { children: React.ReactNode }) {
  const { token } = useAuth();
  const [savedIds, setSavedIds] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!token) {
      setSavedIds(new Set());
      return;
    }
    setLoading(true);
    try {
      const ids = await fetchSavedWorkoutIds();
      setSavedIds(new Set(ids));
    } catch {
      setSavedIds(new Set());
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const isSaved = useCallback((workoutId: number) => savedIds.has(workoutId), [savedIds]);

  const toggle = useCallback(
    async (workoutId: number) => {
      if (!token) return false;
      const wasSaved = savedIds.has(workoutId);
      setSavedIds((prev) => {
        const next = new Set(prev);
        if (wasSaved) next.delete(workoutId);
        else next.add(workoutId);
        return next;
      });
      try {
        if (wasSaved) await unsaveWorkout(workoutId);
        else await saveWorkout(workoutId);
        return !wasSaved;
      } catch {
        setSavedIds((prev) => {
          const next = new Set(prev);
          if (wasSaved) next.add(workoutId);
          else next.delete(workoutId);
          return next;
        });
        return wasSaved;
      }
    },
    [token, savedIds],
  );

  const value = useMemo(
    () => ({ savedIds, loading, isSaved, toggle, refresh }),
    [savedIds, loading, isSaved, toggle, refresh],
  );

  return <SavedWorkoutsContext.Provider value={value}>{children}</SavedWorkoutsContext.Provider>;
}

export function useSavedWorkouts() {
  const ctx = useContext(SavedWorkoutsContext);
  if (!ctx) {
    throw new Error("useSavedWorkouts must be used within SavedWorkoutsProvider");
  }
  return ctx;
}

export function useSavedWorkoutsOptional() {
  return useContext(SavedWorkoutsContext);
}
