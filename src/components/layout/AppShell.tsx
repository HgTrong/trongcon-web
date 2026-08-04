"use client";

import { usePathname } from "next/navigation";
import CoachChatFab from "@/components/coach/CoachChatFab";
import SiteFooter from "@/components/layout/SiteFooter";
import SiteHeader from "@/components/layout/SiteHeader";
import ToolsChrome, { isToolsPortalPath } from "@/components/layout/ToolsChrome";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const tools = isToolsPortalPath(pathname);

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
