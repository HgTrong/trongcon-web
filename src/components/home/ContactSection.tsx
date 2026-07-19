import Link from "next/link";
import { siteConfig } from "@/lib/site";

export default function ContactSection() {
  return (
    <section id="contact" className="border-t border-white/8 bg-[#111]">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">
          Contact
        </p>
        <h2 className="mt-2 font-display text-2xl tracking-wide text-white sm:text-3xl">
          GET IN TOUCH
        </h2>

        <div className="mt-8 grid gap-8 md:grid-cols-2">
          <div className="space-y-3 text-sm text-zinc-400">
            <p>
              <span className="text-zinc-500">Phone:</span>{" "}
              <a href={`tel:${siteConfig.contact.phone}`} className="text-white hover:text-[#da1f27]">
                {siteConfig.contact.phone}
              </a>
            </p>
            <p>
              <span className="text-zinc-500">Email:</span>{" "}
              <a href={`mailto:${siteConfig.contact.email}`} className="text-white hover:text-[#da1f27]">
                {siteConfig.contact.email}
              </a>
            </p>
            <p>
              <span className="text-zinc-500">Hours:</span> {siteConfig.contact.hours}
            </p>
          </div>

          <div className="rounded-xl border border-white/8 bg-[#141414] p-6">
            <h3 className="font-semibold text-white">Already a member?</h3>
            <p className="mt-2 text-sm text-zinc-400">
              Sign in to open the exercise library and member tools.
            </p>
            <Link
              href="/login"
              className="mt-4 inline-flex rounded-md border border-white/14 px-5 py-2.5 text-sm font-semibold text-zinc-200 hover:border-[#da1f27]/35"
            >
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
