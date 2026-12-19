import Link from "next/link";
import { footerLinks, siteConfig } from "@/lib/site";

function FooterColumn({ title, links }: { title: string; links: readonly { label: string; href: string }[] }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-500">{title}</p>
      <ul className="mt-4 space-y-2">
        {links.map((item) => (
          <li key={item.href}>
            <Link href={item.href} className="text-sm text-zinc-400 light:text-zinc-600 transition hover:text-[#da1f27]">
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-white/8 light:border-black/10 bg-[#0d0d0d] light:bg-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <p className="font-display text-xl tracking-widest text-white light:text-zinc-900">{siteConfig.name}</p>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-zinc-500">{siteConfig.description}</p>
          <p className="mt-4 text-xs text-zinc-600">{siteConfig.contact.email}</p>
        </div>
        <FooterColumn title="Công cụ số" links={footerLinks.tools} />
        <FooterColumn title="Huấn luyện" links={footerLinks.coaching} />
      </div>

      <div className="border-t border-white/6 light:border-black/10 px-4 py-4 text-center text-xs text-zinc-600 sm:px-6">
        © {new Date().getFullYear()} {siteConfig.name}
      </div>
    </footer>
  );
}
