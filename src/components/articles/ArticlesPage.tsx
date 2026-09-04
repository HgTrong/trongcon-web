"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import ArticleCardGrid from "@/components/articles/ArticleCardGrid";
import ArticleCategorySidebar from "@/components/articles/ArticleCategorySidebar";
import FeaturedArticleSlider from "@/components/articles/FeaturedArticleSlider";
import MemberPageShell from "@/components/member/MemberPageShell";
import { useAuth } from "@/context/AuthProvider";
import {
  fetchArticleCategories,
  fetchArticles,
  type ArticleCategory,
  type ArticleListItem,
} from "@/lib/articles-api";

const PAGE_SIZE = 8;

function ArticlesContent() {
  const router = useRouter();
  const { refreshProfile } = useAuth();
  const searchParams = useSearchParams();
  const categoryFromUrl = searchParams.get("category");
  const qFromUrl = searchParams.get("q") ?? "";

  const [categories, setCategories] = useState<ArticleCategory[]>([]);
  const [featured, setFeatured] = useState<ArticleListItem[]>([]);
  const [articles, setArticles] = useState<ArticleListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [keyword, setKeyword] = useState(qFromUrl);
  const [searchQ, setSearchQ] = useState(qFromUrl.trim());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const skipUrlSyncRef = useRef(false);

  useEffect(() => {
    void refreshProfile();
  }, [refreshProfile]);

  useEffect(() => {
    fetchArticleCategories()
      .then(setCategories)
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetchArticles({
      featured: true,
      limit: 8,
      order_by: "created_at",
      order_dir: "DESC",
    })
      .then((res) => setFeatured(res.data))
      .catch(() => setFeatured([]));
  }, []);

  useEffect(() => {
    if (categoryFromUrl) {
      const id = Number(categoryFromUrl);
      setCategoryId(Number.isNaN(id) ? null : id);
    } else {
      setCategoryId(null);
    }
    setPage(1);
  }, [categoryFromUrl]);

  useEffect(() => {
    const urlQ = qFromUrl.trim();
    if (urlQ === searchQ && urlQ === keyword.trim()) return;
    skipUrlSyncRef.current = true;
    setKeyword(qFromUrl);
    setSearchQ(urlQ);
    setPage(1);
  }, [qFromUrl]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const t = window.setTimeout(() => {
      const next = keyword.trim();
      setSearchQ((prev) => (prev === next ? prev : next));
      setPage(1);
    }, 300);
    return () => window.clearTimeout(t);
  }, [keyword]);

  useEffect(() => {
    if (skipUrlSyncRef.current) {
      skipUrlSyncRef.current = false;
      return;
    }
    const params = new URLSearchParams();
    if (categoryId) params.set("category", String(categoryId));
    if (searchQ) params.set("q", searchQ);
    const qs = params.toString();
    const target = qs ? `/articles?${qs}` : "/articles";
    const current = `${window.location.pathname}${window.location.search}`;
    if (current !== target) {
      router.replace(target, { scroll: false });
    }
  }, [searchQ, categoryId, router]);

  const loadArticles = useCallback(async (signal: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchArticles(
        {
          page,
          limit: PAGE_SIZE,
          category_id: categoryId ?? undefined,
          q: searchQ || undefined,
          order_by: "created_at",
          order_dir: "DESC",
        },
        signal,
      );
      if (signal.aborted) return;
      setArticles(res.data);
      setTotal(res.total);
    } catch (err) {
      if (signal.aborted) return;
      if (err instanceof Error && err.name === "AbortError") return;
      setError("Không tải được bài viết.");
      setArticles([]);
      setTotal(0);
    } finally {
      if (!signal.aborted) setLoading(false);
    }
  }, [page, categoryId, searchQ]);

  useEffect(() => {
    const controller = new AbortController();
    void loadArticles(controller.signal);
    return () => controller.abort();
  }, [loadArticles]);

  function selectCategory(id: number | null) {
    setPage(1);
    const params = new URLSearchParams();
    if (id) params.set("category", String(id));
    if (searchQ) params.set("q", searchQ);
    const qs = params.toString();
    router.replace(qs ? `/articles?${qs}` : "/articles", { scroll: false });
  }

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const listTitle = searchQ
    ? "KẾT QUẢ TÌM KIẾM"
    : categoryId
      ? categories.find((c) => c.id === categoryId)?.name?.toUpperCase() ?? "BÀI VIẾT"
      : "MỚI NHẤT";

  return (
    <MemberPageShell
      wide
      requireAuth={false}
      title="BÀI VIẾT"
      subtitle="Mẹo tập luyện, dinh dưỡng và kiến thức phòng gym — biên tập bởi đội ngũ TrongCon."
    >
      <div className="space-y-6">
        <div className="grid gap-4 lg:h-[380px] lg:grid-cols-[minmax(0,1fr)_220px]">
          <FeaturedArticleSlider articles={featured} className="h-full min-h-0" />
          <ArticleCategorySidebar
            categories={categories}
            selectedId={categoryId}
            onSelect={selectCategory}
            className="h-full min-h-0"
          />
        </div>

        <div>
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="font-display text-xl tracking-wide text-white light:text-zinc-900">{listTitle}</h2>
            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
              <input
                type="search"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Tìm bài viết…"
                className="w-full rounded-md border border-white/12 light:border-black/10 bg-[#111] light:bg-white px-3 py-2 text-sm text-zinc-200 light:text-zinc-900 placeholder:text-zinc-600 focus:border-[#da1f27]/50 focus:outline-none sm:w-64"
              />
              {!loading ? (
                <span className="text-xs text-zinc-500 sm:whitespace-nowrap">
                  {total} bài viết
                </span>
              ) : null}
            </div>
          </div>

          {error ? (
            <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {error}
            </p>
          ) : loading ? (
            <p className="text-sm text-zinc-500">Đang tải bài viết…</p>
          ) : (
            <ArticleCardGrid articles={articles} emptyMessage="Không có bài viết khớp tìm kiếm." />
          )}

          {totalPages > 1 ? (
            <div className="mt-6 flex items-center justify-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-md border border-white/12 light:border-black/10 px-3 py-1.5 text-sm text-zinc-300 light:text-zinc-600 disabled:opacity-40"
              >
                Trước
              </button>
              <span className="text-xs text-zinc-500">
                Trang {page} / {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-md border border-white/12 light:border-black/10 px-3 py-1.5 text-sm text-zinc-300 light:text-zinc-600 disabled:opacity-40"
              >
                Sau
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </MemberPageShell>
  );
}

export default function ArticlesPage() {
  return (
    <Suspense fallback={<p className="px-4 py-16 text-center text-zinc-500">Đang tải…</p>}>
      <ArticlesContent />
    </Suspense>
  );
}
