import RequirePremium from "@/components/premium/RequirePremium";

export default function TrainLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequirePremium title="Training tools are Premium" description="My workouts, programs, sessions, and history require Premium.">
      {children}
    </RequirePremium>
  );
}
