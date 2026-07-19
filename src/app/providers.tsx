"use client";

import { AuthProvider } from "@/context/AuthProvider";
import { SavedWorkoutsProvider } from "@/context/SavedWorkoutsProvider";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <SavedWorkoutsProvider>{children}</SavedWorkoutsProvider>
    </AuthProvider>
  );
}
