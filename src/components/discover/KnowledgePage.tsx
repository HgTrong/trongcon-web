"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import DiscoverShell from "@/components/discover/DiscoverShell";
import { fetchArticles, type ArticleListItem } from "@/lib/articles-api";

export default function KnowledgePage() {
  const [articles, setArticles] = useState<ArticleListItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    fetchArticles({ limit: 6, page: 1 })
      .then((res) => setArticles(res.data || []))
      .catch(() => setArticles([]))
      .finally(() => setLoaded(true));
  }, []);

  return (
    <DiscoverShell
      title="KIẾN THỨC & CẢM HỨNG TẬP LUYỆN"
      subtitle="Bài viết từ TrongCon — form, dinh dưỡng, tâm lý phòng gym. Cá nhân hóa lộ trình bằng thư viện bài tập và Coach AI."
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">Blog</p>
          <h2 className="mt-2 font-display text-3xl tracking-wide text-white light:text-zinc-900">BÀI VIẾT MỚI</h2>
        </div>
        <Link href="/articles" className="text-sm font-medium text-[#ff8a90] hover:text-white">
          Xem tất cả →
        </Link>
      </div>

      {!loaded ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-64 animate-pulse rounded-2xl bg-white/5 light:bg-black/5" />
          ))}
        </div>
      ) : articles.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-white/10 light:border-black/10 bg-[#141414] light:bg-white p-8 text-center">
          <p className="text-zinc-400 light:text-zinc-600">Chưa có bài viết công khai. Thêm trong admin CMS.</p>
          <Link href="/exercises" className="mt-4 inline-block text-sm font-semibold text-[#da1f27]">
            Xem thư viện bài tập thay thế →
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((a) => (
            <Link
              key={a.id}
              href={`/articles/${a.slug}`}
              className="group overflow-hidden rounded-2xl border border-white/10 light:border-black/10 bg-[#141414] light:bg-white transition hover:border-[#da1f27]/40"
            >
              <div className="aspect-[16/10] overflow-hidden bg-[#1a1a1a] light:bg-white">
                {a.thumbnail ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={a.thumbnail}
                    alt=""
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center font-display text-2xl text-[#da1f27]/40">
                    TC
                  </div>
                )}
              </div>
              <div className="p-5">
                <h3 className="line-clamp-2 font-semibold text-white light:text-zinc-900 group-hover:text-[#ff8a90]">{a.title}</h3>
                {a.subtitle ? (
                  <p className="mt-2 line-clamp-2 text-sm text-zinc-500">{a.subtitle}</p>
                ) : null}
                <p className="mt-4 text-sm font-medium text-[#da1f27]">Đọc tiếp →</p>
              </div>
            </Link>
          ))}
        </div>
      )}

      <section className="mt-16 grid gap-4 sm:grid-cols-3">
        {[
          { href: "/body-map", title: "Bản đồ cơ", desc: "Chọn nhóm cơ → bài tập phù hợp" },
          { href: "/tools", title: "Công cụ dinh dưỡng", desc: "TDEE, macro, 1RM" },
          { href: "/coach", title: "Coach AI", desc: "Gợi ý thực đơn & giáo án" },
        ].map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="rounded-xl border border-white/10 light:border-black/10 bg-[#141414] light:bg-white p-5 transition hover:border-[#da1f27]/40"
          >
            <h3 className="font-semibold text-white light:text-zinc-900">{item.title}</h3>
            <p className="mt-1 text-sm text-zinc-500">{item.desc}</p>
          </Link>
        ))}
      </section>
    </DiscoverShell>
  );
}
