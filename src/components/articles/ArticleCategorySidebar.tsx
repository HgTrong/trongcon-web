"use client";

import type { ArticleCategory } from "@/lib/articles-api";

type Props = {
  categories: ArticleCategory[];
  selectedId: number | null;
  onSelect: (id: number | null) => void;
  className?: string;
};

export default function ArticleCategorySidebar({
  categories,
  selectedId,
  onSelect,
  className = "",
}: Props) {
  return (
    <aside
      className={`flex h-full flex-col overflow-hidden rounded-xl border border-white/10 light:border-black/10 bg-[#111] light:bg-white ${className}`}
    >
      <div className="shrink-0 border-b border-white/8 light:border-black/10 bg-[#141414] light:bg-white px-4 py-3">
        <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-[#da1f27]">Danh mục</h2>
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto p-2.5">
        <button
          type="button"
          onClick={() => onSelect(null)}
          className={`shrink-0 rounded-md px-3 py-2 text-left text-sm font-medium transition ${
            selectedId === null
              ? "bg-[#da1f27] text-white shadow-[0_4px_16px_rgba(218,31,39,0.25)]"
              : "bg-white/5 light:bg-black/5 text-zinc-400 light:text-zinc-600 hover:bg-white/8 hover:text-zinc-200"
          }`}
        >
          Tất cả bài viết
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => onSelect(cat.id)}
            className={`shrink-0 rounded-md px-3 py-2 text-left text-sm font-medium transition ${
              selectedId === cat.id
                ? "bg-[#da1f27] text-white shadow-[0_4px_16px_rgba(218,31,39,0.25)]"
                : "bg-white/5 light:bg-black/5 text-zinc-400 light:text-zinc-600 hover:bg-white/8 hover:text-zinc-200"
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>
    </aside>
  );
}
