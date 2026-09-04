import Link from "next/link";
import type { ArticleListItem } from "@/lib/articles-api";

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("vi-VN", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

type Props = {
  articles: ArticleListItem[];
  emptyMessage?: string;
  gridClassName?: string;
};

export default function ArticleCardGrid({ articles, emptyMessage, gridClassName }: Props) {
  if (!articles.length) {
    return (
      <p className="rounded-xl border border-dashed border-white/12 light:border-black/10 bg-[#111] light:bg-white px-4 py-12 text-center text-sm text-zinc-500">
        {emptyMessage ?? "Chưa có bài viết trong danh mục này."}
      </p>
    );
  }

  return (
    <div className={`grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 ${gridClassName ?? ""}`}>
      {articles.map((article) => {
        const thumb = article.thumbnail || "/logo-trongcon.png";
        return (
          <Link
            key={article.id}
            href={`/articles/${article.slug}`}
            className="group overflow-hidden rounded-xl border border-white/10 light:border-black/10 bg-[#111] light:bg-white transition hover:border-[#da1f27]/35 hover:shadow-[0_8px_32px_rgba(218,31,39,0.12)]"
          >
            <div className="aspect-[16/10] overflow-hidden bg-zinc-900 light:bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={thumb}
                alt=""
                className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
              />
            </div>
            <div className="p-3">
              {article.category_name ? (
                <p className="text-[10px] font-semibold uppercase tracking-wide text-[#da1f27]">
                  {article.category_name}
                </p>
              ) : null}
              <h3 className="mt-1 line-clamp-3 font-display text-sm leading-snug tracking-wide text-white light:text-zinc-900 group-hover:text-[#ff8a90] lg:text-[15px]">
                {article.title}
              </h3>
              {article.subtitle ? (
                <p className="mt-1.5 line-clamp-2 text-xs text-zinc-500">{article.subtitle}</p>
              ) : null}
              <p className="mt-2 text-[11px] text-zinc-600 light:text-zinc-500">{formatDate(article.created_at)}</p>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
