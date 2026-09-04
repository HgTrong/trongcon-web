"use client";

import { usePathname } from "next/navigation";
import CoachChatFab from "@/components/coach/CoachChatFab";
import { useAuth } from "@/context/AuthProvider";
import SiteFooter from "@/components/layout/SiteFooter";
import SiteHeader from "@/components/layout/SiteHeader";
import ToolsChrome, { isToolsPortalPath } from "@/components/layout/ToolsChrome";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, loading } = useAuth();
  // ToolsChrome is the lightweight portal for guests browsing the free catalog.
  // Logged-in members must keep the full SiteHeader everywhere — otherwise
  // clicking a "Tập luyện" dropdown item drops them into a reduced header with
  // no way back except "← Hub", losing the rest of the member nav.
  const tools = isToolsPortalPath(pathname) && !loading && !user;

  if (tools) {
    return (
      <>
        <ToolsChrome />
        <main className="flex-1">{children}</main>
      </>
    );
  }

  return (
    <>
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <CoachChatFab />
    </>
  );
}
