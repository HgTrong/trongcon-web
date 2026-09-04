import type { Metadata } from "next";
import { Barlow_Condensed, Be_Vietnam_Pro } from "next/font/google";
import Providers from "@/app/providers";
import AppShell from "@/components/layout/AppShell";
import { siteConfig } from "@/lib/site";
import "./globals.css";

/** Body — full Vietnamese glyph coverage. */
const beVietnam = Be_Vietnam_Pro({
  variable: "--font-sans-face",
  weight: ["400", "500", "600", "700"],
  subsets: ["latin", "latin-ext", "vietnamese"],
});

/**
 * Display headings — condensed gym look with Vietnamese support.
 * (Bebas Neue has no VN diacritics → broken fallback glyphs.)
 */
const display = Barlow_Condensed({
  variable: "--font-display-face",
  weight: ["600", "700", "800"],
  subsets: ["latin", "latin-ext", "vietnamese"],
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
    <html lang="vi" className={`${beVietnam.variable} ${display.variable} h-full antialiased`}>
      <head>
        <script
          // Set data-theme before hydration so the page never flashes the wrong theme on load.
          dangerouslySetInnerHTML={{
            __html:
              "try{var t=localStorage.getItem('trongcon-theme');if(t==='light')document.documentElement.setAttribute('data-theme','light');}catch(e){}",
          }}
        />
      </head>
      <body suppressHydrationWarning className="flex min-h-full flex-col bg-background text-foreground">
        <Providers>
          <AppShell>{children}</AppShell>
        </Providers>
      </body>
    </html>
  );
}
