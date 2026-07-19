import type { Metadata } from "next";
import { Bebas_Neue, Heebo } from "next/font/google";
import Providers from "@/app/providers";
import CoachChatFab from "@/components/coach/CoachChatFab";
import SiteFooter from "@/components/layout/SiteFooter";
import SiteHeader from "@/components/layout/SiteHeader";
import { siteConfig } from "@/lib/site";
import "./globals.css";

const heebo = Heebo({
  variable: "--font-heebo",
  subsets: ["latin", "latin-ext"],
});

const bebas = Bebas_Neue({
  variable: "--font-bebas",
  weight: "400",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: siteConfig.name,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${heebo.variable} ${bebas.variable} h-full antialiased`}>
      <body suppressHydrationWarning className="flex min-h-full flex-col bg-[#0a0a0a] text-zinc-100">
        <Providers>
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <SiteFooter />
          <CoachChatFab />
        </Providers>
      </body>
    </html>
  );
}
