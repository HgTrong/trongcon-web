import PTStudioShell from "@/components/pt/PTStudioShell";

export default function PTLayout({ children }: { children: React.ReactNode }) {
  return <PTStudioShell>{children}</PTStudioShell>;
}
