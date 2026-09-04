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
import { fetchArticles } from "@/lib/articles-api";
import { fetchExercises, fetchRoutines } from "@/lib/catalog-api";
import type { ExerciseListItem } from "@/lib/catalog-types";
import { fetchTrainers, type Trainer } from "@/lib/gym-api";
import { accountLabel, displayName, hasPremiumAccess, homePathForUser } from "@/lib/user-utils";

type Counts = {
  exercises: number;
  programs: number;
  articles: number;
  trainers: number;
};

export default function MemberHub() {
  const { user } = useAuth();
  const [counts, setCounts] = useState<Counts | null>(null);
  const [featured, setFeatured] = useState<ExerciseListItem[]>([]);
  const [coaches, setCoaches] = useState<Trainer[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const [exRes, routineRes, artRes, trainerRes] = await Promise.all([
          fetchExercises({ page: 1, limit: 6, order_by: "views", order_dir: "DESC" }),
          fetchRoutines({ limit: 1 }),
          fetchArticles({ page: 1, limit: 1 }),
          fetchTrainers({ page: 1, limit: 4 }),
        ]);
        if (cancelled) return;
        setCounts({
          exercises: exRes.total ?? exRes.data?.length ?? 0,
          programs: routineRes.total ?? 0,
          articles: artRes.total ?? 0,
          trainers: trainerRes.total ?? trainerRes.data?.length ?? 0,
        });
        setFeatured((exRes.data ?? []).slice(0, 6));
        setCoaches((trainerRes.data ?? []).slice(0, 4));
      } catch (err) {
        if (!cancelled) setError(friendlyApiMessage(err, "Không tải được dữ liệu hub."));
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
  const home = homePathForUser(user);

  const toolkit = [
    {
      label: "Thư viện bài tập",
      href: "/exercises",
      description: "GIF, nhóm cơ, lọc theo dụng cụ.",
      icon: "dumbbell",
      locked: false,
      lockReason: undefined as string | undefined,
      stat: counts ? `${counts.exercises} bài` : undefined,
    },
    {
      label: "Giáo án",
      href: "/routines",
      description: "Routine mẫu và buổi tập công khai.",
      icon: "calendar",
      locked: false,
      lockReason: undefined,
      stat: counts ? `${counts.programs} giáo án` : undefined,
    },
    {
      label: "PT gửi cho bạn",
      href: "/shared-with-me",
      description: "Buổi tập, giáo án, thực đơn PT gửi riêng cho bạn.",
      icon: "spark",
      locked: false,
      lockReason: undefined,
      stat: undefined,
    },
    {
      label: "Nhật ký ăn",
      href: "/food-log",
      description: "Ghi bữa, theo dõi kcal & streak.",
      icon: "chart",
      locked: !premium,
      lockReason: "Cần Premium",
      stat: "Premium",
    },
    {
      label: "Công cụ số",
      href: "/tools",
      description: "TDEE, macro, 1RM — dùng miễn phí.",
      icon: "spark",
      locked: false,
      lockReason: undefined,
      stat: "3 máy tính",
    },
    {
      label: "Bản đồ cơ thể",
      href: "/body-map",
      description: "Chọn vùng cơ → bài tập phù hợp.",
      icon: "body",
      locked: false,
      lockReason: undefined,
      stat: "Miễn phí",
    },
    {
      label: "Hồ sơ & gói",
      href: "/profile",
      description: "Cập nhật thông tin, xem Premium.",
      icon: "chart",
      locked: false,
      lockReason: undefined,
      stat: accountLabel(user.account_type),
    },
  ];

  return (
    <div className="min-h-screen bg-[#0a0a0a] light:bg-[#f6f5f3]">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_at_top,_rgba(218,31,39,0.18),_transparent_55%)]" />

      <div className="relative mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 border-b border-white/8 light:border-black/10 pb-10 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#da1f27]">Khu hội viên</p>
            <h1 className="mt-2 font-display text-4xl text-white light:text-zinc-900 sm:text-5xl">Xin chào, {name}</h1>
            <p className="mt-3 max-w-xl text-zinc-400 light:text-zinc-600">
              {accountLabel(user.account_type)}
              {premium
                ? " · Đã mở nhật ký ăn & theo dõi tiến độ"
                : " · Khu tra cứu đã mở — Premium mở khóa nhật ký & tiến độ"}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href={home === "/member" ? "/" : home}
              className="rounded-md border border-white/14 px-4 py-2.5 text-sm text-zinc-300 light:text-zinc-600 transition hover:border-[#da1f27]/40 hover:text-white"
            >
              ← Trang chủ
            </Link>
            {!premium ? (
              <Link
                href="/premium"
                className="rounded-md border border-[#da1f27]/40 px-4 py-2.5 text-sm font-semibold text-[#ff8a90] transition hover:bg-[#da1f27]/10"
              >
                Nâng cấp Premium →
              </Link>
            ) : null}
            <Link
              href="/profile"
              className="rounded-md border border-white/14 px-4 py-2.5 text-sm text-zinc-300 light:text-zinc-600 transition hover:border-[#da1f27]/40 hover:text-white"
            >
              Sửa hồ sơ
            </Link>
          </div>
        </div>

        {error ? (
          <p className="mt-6 rounded-xl border border-[#da1f27]/25 bg-[#da1f27]/8 px-4 py-3 text-sm text-[#ff8a90]">
            {error}
          </p>
        ) : null}

        <section className="mt-10">
          <MyStatusPanel />
        </section>

        <section className="mt-10">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl text-white light:text-zinc-900 sm:text-3xl">Bản đồ cơ</h2>
              <p className="mt-1 text-sm text-zinc-500">Chọn nhóm cơ trên sơ đồ để tìm bài tập phù hợp.</p>
            </div>
            <Link href="/body-map" className="text-sm font-medium text-[#da1f27] hover:underline">
              Mở toàn màn hình →
            </Link>
          </div>
          <BodyMapBoard />
        </section>

        <section className="mt-10">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl text-white light:text-zinc-900 sm:text-3xl">Tiến độ của bạn</h2>
              <p className="mt-1 text-sm text-zinc-500">Streak nhật ký ăn và mục tiêu dinh dưỡng.</p>
            </div>
            <Link href="/my/progress" className="text-sm font-medium text-[#da1f27] hover:underline">
              Xem đầy đủ →
            </Link>
          </div>
          <MemberProgressPanel compact />
        </section>

        <section className="mt-12">
          <div className="mb-6">
            <h2 className="font-display text-2xl text-white light:text-zinc-900 sm:text-3xl">Bộ công cụ</h2>
            <p className="mt-1 text-sm text-zinc-500">Tra cứu miễn phí. Nhật ký ăn cần Premium.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {toolkit.map((item) => (
              <UtilityCard key={item.href} {...item} />
            ))}
          </div>
        </section>

        <section className="mt-12 grid gap-4 sm:grid-cols-3">
          <SummaryStat label="Bài tập" value={counts ? `${counts.exercises}` : "—"} hint="trong thư viện" />
          <SummaryStat
            label="Giáo án"
            value={counts ? `${counts.programs}` : "—"}
            hint="kế hoạch công khai"
          />
          <SummaryStat label="Công cụ" value="3" hint="máy tính dinh dưỡng" />
        </section>

        {coaches.length > 0 ? (
          <div className="mt-14">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl text-white light:text-zinc-900 sm:text-3xl">HLV của bạn</h2>
                <p className="mt-1 text-sm text-zinc-500">Huấn luyện viên TrongCon đang nhận học viên.</p>
              </div>
              <Link href="/trainers" className="text-sm font-medium text-[#da1f27] hover:underline">
                Xem tất cả HLV →
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {coaches.map((t) => (
                <Link
                  key={t.id}
                  href={`/trainers/${t.id}`}
                  className="group overflow-hidden rounded-2xl border border-white/10 light:border-black/10 bg-[#141414] light:bg-white transition hover:border-[#da1f27]/40"
                >
                  <div className="relative aspect-[4/5] bg-black/40">
                    {t.avatar_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={t.avatar_url}
                        alt={t.display_name}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-gradient-to-br from-[#1a1a1a] to-[#0d0d0d] font-display text-4xl text-zinc-600">
                        {t.display_name.slice(0, 1)}
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <h3 className="font-display text-lg text-white light:text-zinc-900 group-hover:text-[#ff8a90]">{t.display_name}</h3>
                    <p className="mt-1 line-clamp-2 text-sm text-zinc-500">
                      {t.title || t.specialties || t.bio || "HLV TrongCon"}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        ) : null}

        {featured.length > 0 ? (
          <div className="mt-14">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl text-white light:text-zinc-900 sm:text-3xl">Bài tập nổi bật</h2>
                <p className="mt-1 text-sm text-zinc-500">Đang được xem nhiều trong thư viện.</p>
              </div>
              <Link href="/exercises" className="text-sm font-medium text-[#da1f27] hover:underline">
                Xem thư viện →
              </Link>
            </div>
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
          </div>
        ) : null}
      </div>
    </div>
  );
}

function SummaryStat({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="rounded-2xl border border-white/10 light:border-black/10 bg-[#111] light:bg-white px-5 py-5">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-500">{label}</p>
      <p className="mt-2 font-display text-3xl text-white light:text-zinc-900">{value}</p>
      <p className="mt-1 text-sm text-zinc-500">{hint}</p>
    </div>
  );
}
