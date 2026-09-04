"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import ArticleAuthorAvatar from "@/components/articles/ArticleAuthorAvatar";
import type { ArticleListItem } from "@/lib/articles-api";

const AUTO_PLAY_MS = 5000;
const TRANSITION_MS = 700;

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("vi-VN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

type SlideProps = {
  article: ArticleListItem;
  active: boolean;
  reducedMotion: boolean;
  showNav: boolean;
  onPrev: () => void;
  onNext: () => void;
};

function FeaturedSlide({ article, active, reducedMotion, showNav, onPrev, onNext }: SlideProps) {
  const thumb = article.thumbnail || "/logo-trongcon.png";

  return (
    <div
      aria-hidden={!active}
      className={`absolute inset-0 grid grid-cols-1 sm:grid-cols-[minmax(0,42%)_minmax(0,1fr)] ${
        reducedMotion ? "" : "transition-opacity ease-in-out"
      } ${active ? "z-10 opacity-100" : "z-0 opacity-0 pointer-events-none"}`}
      style={reducedMotion ? undefined : { transitionDuration: `${TRANSITION_MS}ms` }}
    >
      <div className="flex min-h-0 flex-col bg-gradient-to-br from-[#da1f27]/15 via-[#111] to-[#111]">
        <div
          className={`flex min-h-0 flex-1 flex-col justify-center px-5 py-5 sm:px-6 ${
            reducedMotion ? "" : "transition-all ease-out"
          } ${active ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"}`}
          style={reducedMotion ? undefined : { transitionDuration: `${TRANSITION_MS}ms` }}
        >
          <Link href={`/articles/${article.slug}`} className="group min-h-0" tabIndex={active ? 0 : -1}>
            <h2 className="line-clamp-4 font-display text-xl leading-tight tracking-wide text-white light:text-zinc-900 transition-colors group-hover:text-[#ff8a90] sm:text-2xl lg:text-[1.65rem]">
              {article.title}
            </h2>
            {article.subtitle ? (
              <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-zinc-400 light:text-zinc-600">{article.subtitle}</p>
            ) : null}
          </Link>
        </div>

        <div className="flex shrink-0 items-center justify-between border-t border-white/8 light:border-black/10 bg-[#0d0d0d]/80 light:bg-white/80 px-5 py-2 text-xs text-zinc-500 sm:px-6">
          <span className="truncate">{formatDate(article.created_at)}</span>
          {article.category_name ? (
            <span className="ml-2 shrink-0 text-[#ff8a90]">{article.category_name}</span>
          ) : null}
        </div>

        <div className="flex shrink-0 items-center justify-between bg-gradient-to-r from-[#da1f27] to-[#8b1218] px-5 py-2.5 sm:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <ArticleAuthorAvatar
              article={article}
              size="sm"
              className="!rounded-full ring-1 ring-black/25"
            />
            <span className="truncate text-sm font-semibold text-white">
              {article.author_name || article.user_email?.split("@")[0] || "TrongCon"}
            </span>
          </div>
          {showNav ? (
            <div className="flex shrink-0 gap-1">
              <button
                type="button"
                onClick={onPrev}
                tabIndex={active ? 0 : -1}
                className="rounded-md bg-black/20 px-2 py-0.5 text-sm text-white transition hover:bg-black/35"
                aria-label="Bài nổi bật trước"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={onNext}
                tabIndex={active ? 0 : -1}
                className="rounded-md bg-black/20 px-2 py-0.5 text-sm text-white transition hover:bg-black/35"
                aria-label="Bài nổi bật sau"
              >
                ›
              </button>
            </div>
          ) : null}
        </div>
      </div>

      <Link
        href={`/articles/${article.slug}`}
        tabIndex={active ? 0 : -1}
        className="relative block min-h-[200px] overflow-hidden bg-zinc-900 light:bg-white sm:min-h-0 sm:h-full"
      >
        <span className="absolute left-3 top-3 z-10 rounded-md bg-[#da1f27] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white shadow-[0_4px_16px_rgba(218,31,39,0.4)]">
          Nổi bật
        </span>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={thumb}
          alt=""
          className={`absolute inset-0 h-full w-full object-cover ${
            reducedMotion ? "" : "transition-transform ease-out"
          } ${active ? "scale-100" : "scale-105"}`}
          style={reducedMotion ? undefined : { transitionDuration: `${TRANSITION_MS + 200}ms` }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
      </Link>
    </div>
  );
}

type Props = {
  articles: ArticleListItem[];
  className?: string;
};

export default function FeaturedArticleSlider({ articles, className = "" }: Props) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [autoReset, setAutoReset] = useState(0);

  useEffect(() => {
    setIndex(0);
  }, [articles]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => {
      setReducedMotion(mq.matches);
      if (mq.matches) setPaused(true);
    };
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const bumpAuto = useCallback(() => setAutoReset((n) => n + 1), []);

  useEffect(() => {
    if (articles.length <= 1 || paused || reducedMotion) return;
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % articles.length);
    }, AUTO_PLAY_MS);
    return () => window.clearInterval(id);
  }, [articles.length, paused, reducedMotion, autoReset]);

  const prev = useCallback(() => {
    setIndex((i) => (i - 1 + articles.length) % articles.length);
    bumpAuto();
  }, [articles.length, bumpAuto]);

  const next = useCallback(() => {
    setIndex((i) => (i + 1) % articles.length);
    bumpAuto();
  }, [articles.length, bumpAuto]);

  const goTo = useCallback(
    (i: number) => {
      setIndex(i);
      bumpAuto();
    },
    [bumpAuto],
  );

  if (!articles.length) {
    return (
      <section
        className={`flex h-full min-h-[280px] items-center justify-center overflow-hidden rounded-xl border border-dashed border-white/12 light:border-black/10 bg-[#111] light:bg-white lg:min-h-0 ${className}`}
      >
        <p className="px-6 text-center text-sm text-zinc-500">Chưa có bài viết nổi bật.</p>
      </section>
    );
  }

  const showNav = articles.length > 1;

  return (
    <section
      className={`relative flex h-full min-h-[280px] flex-col overflow-hidden rounded-xl border border-white/10 light:border-black/10 bg-[#111] light:bg-white lg:min-h-0 ${className}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => {
        if (!reducedMotion) setPaused(false);
      }}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null) && !reducedMotion) {
          setPaused(false);
        }
      }}
    >
      <div className="relative min-h-0 flex-1">
        {articles.map((article, i) => (
          <FeaturedSlide
            key={article.id}
            article={article}
            active={i === index}
            reducedMotion={reducedMotion}
            showNav={showNav}
            onPrev={prev}
            onNext={next}
          />
        ))}
      </div>

      {showNav ? (
        <div className="absolute bottom-3 left-0 right-0 z-20 flex justify-center gap-1.5 sm:left-[42%]">
          {articles.map((a, i) => (
            <button
              key={a.id}
              type="button"
              onClick={() => goTo(i)}
              className={`h-2 w-2 rounded-full transition-all duration-300 ${
                i === index ? "scale-110 bg-[#da1f27] ring-2 ring-white/30" : "bg-white/40 hover:bg-white/60"
              }`}
              aria-label={`Xem bài nổi bật ${i + 1}`}
              aria-current={i === index ? "true" : undefined}
            />
          ))}
        </div>
      ) : null}
    </section>
  );
}
