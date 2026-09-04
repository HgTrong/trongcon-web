import Link from "next/link";
import { footerLinks, siteConfig } from "@/lib/site";

export default function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-white/8 light:border-black/10 bg-[#0d0d0d] light:bg-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <p className="font-display text-xl tracking-widest text-white light:text-zinc-900">{siteConfig.name}</p>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-zinc-500">
            {siteConfig.description}
          </p>
          <p className="mt-4 text-xs text-zinc-600">{siteConfig.contact.hours}</p>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-500">
            Phòng tập
          </p>
          <ul className="mt-4 space-y-2">
            {footerLinks.gym.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-sm text-zinc-400 light:text-zinc-600 transition hover:text-[#da1f27]">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-500">
            Hội viên
          </p>
          <ul className="mt-4 space-y-2">
            {footerLinks.members.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-sm text-zinc-400 light:text-zinc-600 transition hover:text-[#da1f27]">
                  {item.label}
                  {"membersOnly" in item && item.membersOnly ? " (cần đăng nhập)" : ""}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-white/6 light:border-black/10 px-4 py-4 text-center text-xs text-zinc-600 sm:px-6">
        © {new Date().getFullYear()} {siteConfig.name}. Quản trị nội dung: cổng CMS riêng.
      </div>
    </footer>
  );
}
