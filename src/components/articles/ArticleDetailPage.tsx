"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ArticleAuthorAvatar from "@/components/articles/ArticleAuthorAvatar";
import ArticleCardGrid from "@/components/articles/ArticleCardGrid";
import MemberPageShell from "@/components/member/MemberPageShell";
import { useAuth } from "@/context/AuthProvider";
import { fetchArticleBySlug, fetchArticles, type ArticleDetail, type ArticleListItem } from "@/lib/articles-api";
import { youtubeEmbedUrl } from "@/lib/exercise-utils";
import { isVideoUrl } from "@/lib/media-utils";
import { savePTAttribution } from "@/lib/pt-attribution";
import LikeContentButton from "@/components/common/LikeContentButton";

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("vi-VN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: "smooth" });
}

type Props = {
  slug: string;
};

export default function ArticleDetailPage({ slug }: Props) {
  const { refreshProfile } = useAuth();
  const [article, setArticle] = useState<ArticleDetail | null>(null);
  const [related, setRelated] = useState<ArticleListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void refreshProfile();
  }, [refreshProfile]);

  useEffect(() => {
    setLoading(true);
    setError(null);
    setRelated([]);
    fetchArticleBySlug(slug)
      .then((a) => {
        setArticle(a);
        if (a.author?.trainer_id) {
          savePTAttribution({
            trainer_profile_id: a.author.trainer_id,
            content_type: "article",
            content_id: a.id,
            title: a.title,
          });
        }
      })
      .catch(() => setError("Không tìm thấy bài viết."))
      .finally(() => setLoading(false));
  }, [slug]);

  useEffect(() => {
    if (!article?.category_id) return;
    let cancelled = false;
    fetchArticles({
      category_id: article.category_id,
      limit: 8,
      order_by: "created_at",
      order_dir: "DESC",
    })
      .then((res) => {
        if (cancelled) return;
        setRelated(res.data.filter((a) => a.slug !== article.slug).slice(0, 3));
      })
      .catch(() => {
        if (!cancelled) setRelated([]);
      });
    return () => {
      cancelled = true;
    };
  }, [article]);

  if (loading) {
    return (
      <MemberPageShell requireAuth={false} title="BÀI VIẾT" subtitle="Đang tải…">
        <p className="text-sm text-zinc-500">Đang tải bài viết…</p>
      </MemberPageShell>
    );
  }

  if (error || !article) {
    return (
      <MemberPageShell requireAuth={false} title="BÀI VIẾT" subtitle="Không tìm thấy">
        <p className="text-sm text-red-300">{error}</p>
        <Link href="/articles" className="mt-4 inline-block text-sm text-[#da1f27] hover:underline">
          ← Về danh sách bài viết
        </Link>
      </MemberPageShell>
    );
  }

  const thumb = article.thumbnail || "/logo-trongcon.png";
  const videoUrl = article.video?.trim() ?? "";
  const embedUrl = videoUrl ? youtubeEmbedUrl(videoUrl) : null;
  const directVideo = videoUrl && isVideoUrl(videoUrl);

  return (
    <MemberPageShell wide requireAuth={false} title={article.title} subtitle={article.subtitle || article.category_name}>
      <div className="mx-auto max-w-3xl">
        <Link
          href="/articles"
          className="text-xs font-medium uppercase tracking-wide text-zinc-500 hover:text-[#da1f27]"
        >
          ← Tất cả bài viết
        </Link>

        <article className="mt-6 overflow-hidden rounded-2xl border border-white/10 light:border-black/10 bg-[#111] light:bg-white">
          <div className="aspect-[21/9] overflow-hidden bg-zinc-900 light:bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={thumb} alt="" className="h-full w-full object-cover" />
          </div>

          <div className="border-b border-white/8 light:border-black/10 px-6 py-4 sm:px-8">
            <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-500">
              <span>{formatDate(article.created_at)}</span>
              {article.category_name ? (
                <>
                  <span aria-hidden>·</span>
                  <span>{article.category_name}</span>
                </>
              ) : null}
              {article.author_name || article.user_email ? (
                <>
                  <span aria-hidden>·</span>
                  {article.author?.trainer_id ? (
                    <Link
                      href={`/trainers/${article.author.trainer_id}`}
                      onClick={() =>
                        savePTAttribution({
                          trainer_profile_id: article.author!.trainer_id,
                          content_type: "article",
                          content_id: article.id,
                          title: article.title,
                        })
                      }
                      className="inline-flex items-center gap-2 text-zinc-400 light:text-zinc-600 hover:text-[#ff8a90]"
                    >
                      <ArticleAuthorAvatar article={article} size="sm" className="!rounded-full" />
                      <span>{article.author_name || article.user_email?.split("@")[0]}</span>
                    </Link>
                  ) : (
                    <span className="inline-flex items-center gap-2 text-zinc-400 light:text-zinc-600">
                      <ArticleAuthorAvatar article={article} size="sm" className="!rounded-full" />
                      <span>{article.author_name || article.user_email?.split("@")[0]}</span>
                    </span>
                  )}
                </>
              ) : null}
              {(article.views ?? 0) > 0 ? (
                <>
                  <span aria-hidden>·</span>
                  <span>
                    {article.views} lượt xem
                  </span>
                </>
              ) : null}
              {article.author?.trainer_id ? (
                <>
                  <span aria-hidden>·</span>
                  <LikeContentButton
                    trainerProfileId={article.author.trainer_id}
                    contentType="article"
                    contentId={article.id}
                    title={article.title}
                  />
                </>
              ) : null}
            </div>
            <h1 className="mt-3 font-display text-3xl tracking-wide text-white light:text-zinc-900 sm:text-4xl">
              {article.title}
            </h1>
            {article.subtitle ? (
              <p className="mt-3 text-base text-zinc-400 light:text-zinc-600">{article.subtitle}</p>
            ) : null}
          </div>

          {embedUrl || directVideo ? (
            <div className="border-b border-white/8 light:border-black/10 px-6 py-6 sm:px-8">
              <div className="overflow-hidden rounded-xl border border-white/10 light:border-black/10 bg-black">
                <div className="relative aspect-video">
                  {embedUrl ? (
                    <iframe
                      src={embedUrl}
                      title={`${article.title} video`}
                      className="absolute inset-0 h-full w-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                    />
                  ) : (
                    <video
                      src={videoUrl}
                      controls
                      playsInline
                      className="absolute inset-0 h-full w-full bg-black object-contain"
                    />
                  )}
                </div>
              </div>
            </div>
          ) : null}

          <div
            className="article-content px-6 py-8 text-zinc-300 light:text-zinc-600 sm:px-8 [&_a]:text-[#ff8a90] [&_a]:underline [&_blockquote]:border-l-4 [&_blockquote]:border-[#da1f27]/40 [&_blockquote]:pl-4 [&_h2]:mt-8 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:text-white [&_h2]:light:text-zinc-900 [&_h3]:mt-6 [&_h3]:text-xl [&_h3]:text-white [&_h3]:light:text-zinc-900 [&_img]:my-4 [&_img]:max-w-full [&_img]:rounded-lg [&_li]:my-1 [&_ol]:my-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:my-4 [&_p]:leading-relaxed [&_ul]:my-4 [&_ul]:list-disc [&_ul]:pl-6"
            dangerouslySetInnerHTML={{ __html: article.content }}
          />
        </article>
      </div>

      {related.length > 0 ? (
        <section className="mx-auto mt-12 max-w-5xl">
          <h2 className="font-display text-2xl tracking-wide text-white light:text-zinc-900">BÀI VIẾT LIÊN QUAN</h2>
          {article.category_name ? (
            <p className="mt-1 text-sm text-zinc-500">Thêm trong {article.category_name}</p>
          ) : null}
          <div className="mt-5">
            <ArticleCardGrid articles={related} gridClassName="sm:grid-cols-2 lg:grid-cols-3" />
          </div>
        </section>
      ) : null}

      <div className="mt-10 flex justify-center pb-4">
        <button
          type="button"
          onClick={scrollToTop}
          className="inline-flex items-center gap-2 rounded-md border border-white/12 light:border-black/10 bg-[#111] light:bg-white px-5 py-2.5 text-sm font-medium text-zinc-300 light:text-zinc-600 transition hover:border-[#da1f27]/40 hover:text-white"
        >
          <span aria-hidden>↑</span>
          Về đầu trang
        </button>
      </div>
    </MemberPageShell>
  );
}
