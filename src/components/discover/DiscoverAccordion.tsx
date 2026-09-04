"use client";

import { useState } from "react";

type Item = {
  id: string;
  title: string;
  body: React.ReactNode;
};

export default function DiscoverAccordion({ items, defaultOpen }: { items: Item[]; defaultOpen?: string }) {
  const [open, setOpen] = useState(defaultOpen ?? items[0]?.id);

  return (
    <div className="divide-y divide-white/10 light:divide-black/10 rounded-2xl border border-white/10 light:border-black/10 bg-[#141414] light:bg-white">
      {items.map((item) => {
        const isOpen = open === item.id;
        return (
          <div key={item.id}>
            <button
              type="button"
              onClick={() => setOpen(isOpen ? "" : item.id)}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition hover:bg-white/[0.03]"
              aria-expanded={isOpen}
            >
              <span className={`font-semibold ${isOpen ? "text-white light:text-zinc-900" : "text-zinc-300 light:text-zinc-600"}`}>{item.title}</span>
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-lg leading-none transition ${
                  isOpen
                    ? "border-[#da1f27]/50 bg-[#da1f27]/15 text-[#ff8a90]"
                    : "border-white/15 light:border-black/10 text-zinc-500"
                }`}
                aria-hidden
              >
                {isOpen ? "−" : "+"}
              </span>
            </button>
            {isOpen ? <div className="px-5 pb-5 text-sm leading-relaxed text-zinc-400 light:text-zinc-600">{item.body}</div> : null}
          </div>
        );
      })}
    </div>
  );
}
