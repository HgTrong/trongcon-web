"use client";

import { AuthProvider } from "@/context/AuthProvider";
import { SavedWorkoutsProvider } from "@/context/SavedWorkoutsProvider";
import { ThemeProvider } from "@/context/ThemeProvider";
import { ToastProvider } from "@/context/ToastProvider";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <AuthProvider>
        <SavedWorkoutsProvider>
          <ToastProvider>{children}</ToastProvider>
        </SavedWorkoutsProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
