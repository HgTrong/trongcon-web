"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import BodyMapBoard from "@/components/body-map/BodyMapBoard";
import ExerciseMedia from "@/components/exercises/ExerciseMedia";
import UtilityCard from "@/components/member/UtilityCard";
import MemberProgressPanel from "@/components/member/MemberProgressPanel";
import MyStatusPanel from "@/components/member/MyStatusPanel";
import { useAuth } from "@/context/AuthProvider";
import { friendlyApiMessage } from "@/lib/api";
import { fetchExercises, fetchRoutines } from "@/lib/catalog-api";
import type { ExerciseListItem } from "@/lib/catalog-types";
import { accountLabel, displayName, hasPremiumAccess } from "@/lib/user-utils";

type Counts = {
  exercises: number;
  programs: number;
};

function SectionHead({
  title,
  subtitle,
  link,
}: {
  title: string;
  subtitle: string;
  link?: { href: string; label: string };
}) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="font-display text-2xl text-white light:text-zinc-900 sm:text-3xl">{title}</h2>
        <p className="mt-1 text-sm text-zinc-500">{subtitle}</p>
      </div>
      {link ? (
        <Link href={link.href} className="text-sm font-medium text-[#da1f27] hover:underline">
          {link.label}
        </Link>
      ) : null}
    </div>
  );
}

export default function MemberHub() {
  const { user } = useAuth();
  const [counts, setCounts] = useState<Counts | null>(null);
  const [featured, setFeatured] = useState<ExerciseListItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const [exRes, routineRes] = await Promise.all([
          fetchExercises({ page: 1, limit: 6, order_by: "views", order_dir: "DESC" }),
          fetchRoutines({ limit: 1 }),
        ]);
        if (cancelled) return;
        setCounts({
          exercises: exRes.total ?? exRes.data?.length ?? 0,
          programs: routineRes.total ?? 0,
        });
        setFeatured((exRes.data ?? []).slice(0, 6));
      } catch (err) {
        if (!cancelled) setError(friendlyApiMessage(err, "Không tải được dữ liệu."));
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  if (!user) return null;

  const name = displayName(user);
  const premium = hasPremiumAccess(user);

  const toolkit = [
    {
      label: "Bản đồ cơ thể",
      href: "/body-map",
      description: "Chọn vùng cơ → bài tập phù hợp.",
      icon: "body",
      locked: false,
      stat: "Miễn phí",
    },
    {
      label: "Thư viện bài tập",
      href: "/exercises",
      description: "GIF, nhóm cơ, lọc theo dụng cụ.",
      icon: "dumbbell",
      locked: false,
      stat: counts ? `${counts.exercises} bài` : undefined,
    },
    {
      label: "Giáo án",
      href: "/routines",
      description: "Chương trình nhiều tuần do HLV soạn.",
      icon: "calendar",
      locked: false,
      stat: counts ? `${counts.programs} giáo án` : undefined,
    },
    {
      label: "Tuần này",
      href: "/train/this-week",
      description: "Buổi được kê trong giáo án đang áp dụng.",
      icon: "calendar",
      locked: !premium,
      lockReason: "Cần Premium",
      stat: premium ? undefined : "Premium",
    },
    {
      label: "Máy tính dinh dưỡng",
      href: "/tools",
      description: "TDEE, macro, 1RM — dùng miễn phí.",
      icon: "spark",
      locked: false,
      stat: "3 máy tính",
    },
    {
      label: "Nhật ký ăn",
      href: "/food-log",
      description: "Ghi bữa, theo dõi kcal & streak.",
      icon: "chart",
      locked: !premium,
      lockReason: "Cần Premium",
      stat: premium ? undefined : "Premium",
    },
  ];

  return (
    <div className="min-h-screen bg-[#0a0a0a] light:bg-[#f6f5f3]">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_at_top,_rgba(218,31,39,0.18),_transparent_55%)]" />

      <div className="relative mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 border-b border-white/8 light:border-black/10 pb-10 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#da1f27]">Không gian tập luyện</p>
            <h1 className="mt-2 font-display text-4xl text-white light:text-zinc-900 sm:text-5xl">Xin chào, {name}</h1>
            <p className="mt-3 max-w-xl text-zinc-400 light:text-zinc-600">
              {accountLabel(user.account_type)}
              {premium
                ? " · Đã mở ghi set, nhật ký ăn & theo dõi tiến độ"
                : " · Công cụ tra cứu đã mở — Premium mở khóa ghi set, nhật ký & tiến độ"}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            {!premium ? (
              <Link
                href="/premium"
                className="rounded-md bg-[#da1f27] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#e8353d]"
              >
                Nâng cấp Premium →
              </Link>
            ) : null}
            <Link
              href="/profile"
              className="rounded-md border border-white/14 px-4 py-2.5 text-sm text-zinc-300 light:text-zinc-600 transition hover:border-[#da1f27]/40 hover:text-white"
            >
              Hồ sơ
            </Link>
          </div>
        </div>

        {error ? (
          <p className="mt-6 rounded-xl border border-[#da1f27]/25 bg-[#da1f27]/8 px-4 py-3 text-sm text-[#ff8a90]">
            {error}
          </p>
        ) : null}

        <section className="mt-10">
          <SectionHead
            title="Công cụ số"
            subtitle="Tra cứu miễn phí. Ghi buổi tập và nhật ký ăn cần Premium."
            link={{ href: "/", label: "Tất cả công cụ →" }}
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {toolkit.map((item) => (
              <UtilityCard key={item.href} {...item} />
            ))}
          </div>
        </section>

        <section className="mt-12">
          <SectionHead
            title="HLV & lịch tập"
            subtitle="Gói 1-1 đang dùng, buổi tập sắp tới và nội dung HLV gửi riêng."
            link={{ href: "/packages", label: "Gói PT của tôi →" }}
          />
          <MyStatusPanel />
        </section>

        <section className="mt-12">
          <SectionHead
            title="Tiến độ của bạn"
            subtitle="Streak nhật ký ăn và mục tiêu dinh dưỡng."
            link={{ href: "/my/progress", label: "Xem đầy đủ →" }}
          />
          <MemberProgressPanel compact />
        </section>

        <section className="mt-12">
          <SectionHead
            title="Bản đồ cơ"
            subtitle="Chọn nhóm cơ trên sơ đồ để tìm bài tập phù hợp."
            link={{ href: "/body-map", label: "Mở toàn màn hình →" }}
          />
          <BodyMapBoard />
        </section>

        {featured.length > 0 ? (
          <section className="mt-14">
            <SectionHead
              title="Bài tập nổi bật"
              subtitle="Đang được xem nhiều trong thư viện."
              link={{ href: "/exercises", label: "Xem thư viện →" }}
            />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((ex, idx) => (
                <Link
                  key={ex.id}
                  href={`/exercises/${ex.slug || ex.id}`}
                  className="group overflow-hidden rounded-2xl border border-white/10 light:border-black/10 bg-[#141414] light:bg-white transition hover:border-[#da1f27]/40"
                >
                  <div className="relative aspect-[4/3] bg-black/40">
                    {ex.thumbnail || ex.demo_video_1 ? (
                      <ExerciseMedia
                        src={ex.demo_video_1 || ex.thumbnail || ""}
                        alt={ex.name}
                        poster={ex.thumbnail}
                        preview
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-zinc-600">Chưa có ảnh</div>
                    )}
                    <span className="absolute left-3 top-3 rounded-md bg-black/70 px-2 py-1 text-xs font-semibold text-white">
                      #{idx + 1}
                    </span>
                  </div>
                  <div className="p-4">
                    <h3 className="font-display text-lg text-white light:text-zinc-900 group-hover:text-[#ff8a90]">{ex.name}</h3>
                    <p className="mt-1 line-clamp-2 text-sm text-zinc-500">
                      {ex.summary || "Xem hướng dẫn form, nhóm cơ và dụng cụ."}
                    </p>
                    <p className="mt-3 text-xs font-medium uppercase tracking-wide text-zinc-500">
                      {(ex.views ?? 0).toLocaleString("vi-VN")} lượt xem
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}
