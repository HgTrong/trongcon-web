"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  fetchTrainer,
  fetchTrainerMealPlans,
  fetchTrainerRoutines,
  fetchTrainerWorkouts,
  type Trainer,
} from "@/lib/gym-api";
import {
  checkoutPTPackageStripe,
  checkoutPTPackageVNPay,
  fetchMyPurchasedPTPackages,
  fetchTrainerBookingStatus,
  fetchTrainerPTPackages,
  type PTPackage,
  type TrainerBookingStatus,
  type UserPTPackage,
} from "@/lib/gym-commerce-api";
import type { MealPlan, Routine, Workout } from "@/lib/catalog-types";
import { useAuth } from "@/context/AuthProvider";
import { ApiError } from "@/lib/api";
import { formatVND } from "@/lib/money";
import { readPTAttribution } from "@/lib/pt-attribution";
import { touchPTFunnel } from "@/lib/gym-commerce-api";

function isActiveOwned(p: UserPTPackage, trainerId: number) {
  if (p.status !== "active") return false;
  if (Number(p.trainer_profile_id) !== Number(trainerId)) return false;
  if (p.expires_at) {
    const exp = new Date(p.expires_at).getTime();
    if (!Number.isNaN(exp) && exp < Date.now()) return false;
  }
  return true;
}

function daysLeft(expiresAt?: string) {
  if (!expiresAt) return null;
  const ms = new Date(expiresAt).getTime() - Date.now();
  if (Number.isNaN(ms)) return null;
  return Math.max(0, Math.ceil(ms / (1000 * 60 * 60 * 24)));
}

export default function TrainerProfilePage({ trainerId }: { trainerId: number }) {
  const { user } = useAuth();
  const [trainer, setTrainer] = useState<Trainer | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [mealPlans, setMealPlans] = useState<MealPlan[]>([]);
  const [packages, setPackages] = useState<PTPackage[]>([]);
  const [owned, setOwned] = useState<UserPTPackage[]>([]);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [buyError, setBuyError] = useState<string | null>(null);
  const [bookingStatus, setBookingStatus] = useState<TrainerBookingStatus | null>(null);

  useEffect(() => {
    fetchTrainer(trainerId)
      .then(setTrainer)
      .catch(() => setError("Không tìm thấy huấn luyện viên"));
    fetchTrainerBookingStatus(trainerId)
      .then(setBookingStatus)
      .catch(() => setBookingStatus(null));
    fetchTrainerWorkouts(trainerId).then((r) => setWorkouts(r.data)).catch(() => {});
    fetchTrainerRoutines(trainerId).then((r) => setRoutines(r.data)).catch(() => {});
    fetchTrainerMealPlans(trainerId).then((r) => setMealPlans(r.data)).catch(() => {});
    fetchTrainerPTPackages(trainerId)
      .then((r) => setPackages((r.data || []).filter((p) => p.is_public && p.is_active)))
      .catch(() => {});
  }, [trainerId]);

  useEffect(() => {
    if (!user || !trainerId) return;
    const attr = readPTAttribution(trainerId);
    void touchPTFunnel({
      trainer_profile_id: trainerId,
      event: "profile_visit",
      content_type: attr?.content_type,
      content_id: attr?.content_id,
      title: attr?.title,
    }).catch(() => {});
  }, [user, trainerId]);

  useEffect(() => {
    if (!user) {
      setOwned([]);
      return;
    }
    fetchMyPurchasedPTPackages()
      .then((r) => setOwned((r.data || []).filter((p) => isActiveOwned(p, trainerId))))
      .catch(() => setOwned([]));
  }, [user, trainerId]);

  const primaryOwned = useMemo(() => {
    if (owned.length === 0) return null;
    return [...owned].sort((a, b) => b.session_left - a.session_left)[0];
  }, [owned]);

  const ownedByCatalogId = useMemo(() => {
    const map = new Map<number, UserPTPackage>();
    for (const p of owned) {
      if (p.pt_package_id) map.set(Number(p.pt_package_id), p);
    }
    return map;
  }, [owned]);

  const training = primaryOwned != null;
  // Existing clients of this trainer are never blocked by capacity — only a
  // brand-new client can't start a package once the trainer is full/paused.
  const blockNewClients = Boolean(bookingStatus?.is_full) && !training;
  const leftDays = daysLeft(primaryOwned?.expires_at);
  const progressPct = primaryOwned?.session_total
    ? Math.min(100, (primaryOwned.session_used / primaryOwned.session_total) * 100)
    : 0;

  async function buyPackageVNPay(id: number) {
    if (!user) {
      window.location.href = `/login?next=${encodeURIComponent(`/trainers/${trainerId}`)}`;
      return;
    }
    setBusyKey(`vnpay-${id}`);
    setBuyError(null);
    try {
      const res = await checkoutPTPackageVNPay(id);
      const url = res.checkout_url || res.approve_url;
      if (!url) throw new Error("Thiếu URL thanh toán");
      window.location.href = url;
    } catch (e) {
      setBuyError(e instanceof ApiError ? e.message : e instanceof Error ? e.message : "Thanh toán thất bại");
      setBusyKey(null);
    }
  }

  async function buyPackageStripe(id: number) {
    if (!user) {
      window.location.href = `/login?next=${encodeURIComponent(`/trainers/${trainerId}`)}`;
      return;
    }
    setBusyKey(`stripe-${id}`);
    setBuyError(null);
    try {
      const res = await checkoutPTPackageStripe(id);
      const url = res.checkout_url || res.approve_url;
      if (!url) throw new Error("Thiếu URL thanh toán");
      window.location.href = url;
    } catch (e) {
      setBuyError(e instanceof ApiError ? e.message : e instanceof Error ? e.message : "Thanh toán thất bại");
      setBusyKey(null);
    }
  }

  if (error && !trainer) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <p className="text-sm text-[#ff8a90]">{error}</p>
        <Link href="/trainers" className="mt-4 inline-block text-sm text-[#da1f27]">
          ← Danh sách HLV
        </Link>
      </div>
    );
  }

  if (!trainer) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <p className="text-sm text-zinc-500">Đang tải hồ sơ…</p>
      </div>
    );
  }

  const specialties = trainer.specialties
    .split(/[,;]/)
    .map((x) => x.trim())
    .filter(Boolean);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <Link href="/trainers" className="text-xs uppercase tracking-wide text-zinc-500 hover:text-[#da1f27]">
        ← Danh sách HLV
      </Link>

      {training && primaryOwned ? (
        <section className="relative mt-6 overflow-hidden rounded-2xl border border-[#da1f27]/35 bg-[linear-gradient(135deg,#1a0a0b_0%,#141414_45%,#0c0c0c_100%)]">
          <div
            className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-[#da1f27]/15 blur-3xl"
            aria-hidden
          />
          <div className="pointer-events-none absolute inset-y-0 left-0 w-1.5 bg-[#da1f27]" aria-hidden />
          <div className="relative grid gap-6 p-6 sm:p-8 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#ff8a90]">HLV của bạn</p>
              <h2 className="mt-2 font-display text-3xl tracking-wide text-white light:text-zinc-900 sm:text-4xl">
                ĐANG TẬP CÙNG {trainer.display_name.toUpperCase()}
              </h2>
              <p className="mt-2 max-w-xl text-sm text-zinc-400 light:text-zinc-600">
                Gói đang dùng:{" "}
                <span className="text-zinc-200">{primaryOwned.package_title || "Gói PT"}</span>
                {leftDays != null ? <> · còn {leftDays} ngày</> : null}
              </p>
              <div className="mt-5 max-w-md">
                <div className="flex items-end justify-between gap-3 text-sm">
                  <p className="text-zinc-300 light:text-zinc-600">
                    <span className="font-display text-2xl text-white light:text-zinc-900">{primaryOwned.session_used}</span>
                    <span className="text-zinc-500"> / {primaryOwned.session_total} buổi</span>
                  </p>
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#ff8a90]">
                    còn {primaryOwned.session_left} buổi
                  </p>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10 light:bg-black/10">
                  <div
                    className="h-full rounded-full bg-[#da1f27] transition-[width] duration-500"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row lg:flex-col">
              <Link
                href={`/packages/${primaryOwned.id}#chat`}
                className="inline-flex items-center justify-center rounded-md bg-[#da1f27] px-5 py-3 text-sm font-semibold text-white hover:bg-[#e8353d]"
              >
                Chat với {trainer.display_name.split(" ")[0] || "HLV"}
              </Link>
              <Link
                href={`/packages/${primaryOwned.id}`}
                className="inline-flex items-center justify-center rounded-md border border-white/14 px-5 py-3 text-sm text-zinc-300 light:text-zinc-600 hover:border-white/30"
              >
                Mở gói
              </Link>
            </div>
          </div>
          {owned.length > 1 ? (
            <div className="relative border-t border-white/8 light:border-black/10 px-6 py-3 sm:px-8">
              <p className="text-xs text-zinc-500">
                Bạn còn {owned.length - 1} gói khác đang hoạt động với HLV này —{" "}
                <Link href="/packages" className="text-[#ff8a90] hover:underline">
                  xem tất cả
                </Link>
              </p>
            </div>
          ) : null}
        </section>
      ) : null}

      <div className="mt-6 grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)]">
        <div
          className={`flex flex-col items-center rounded-xl border p-6 text-center lg:items-stretch lg:text-left ${
            training ? "border-[#da1f27]/25 bg-[#da1f27]/[0.06]" : "border-white/8 light:border-black/10 bg-white/[0.02] light:bg-black/5"
          }`}
        >
          <div className="relative mx-auto lg:mx-0">
            <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-2xl bg-[#da1f27]/20 text-2xl font-semibold text-[#ff8a90]">
              {trainer.avatar_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={trainer.avatar_url} alt="" className="h-full w-full object-cover" />
              ) : (
                trainer.display_name.slice(0, 2).toUpperCase()
              )}
            </div>
            {training ? (
              <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#da1f27] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                HLV của bạn
              </span>
            ) : null}
          </div>
          <h1 className="mt-5 font-display text-3xl text-white light:text-zinc-900">{trainer.display_name}</h1>
          <p className="mt-1 text-sm text-zinc-400 light:text-zinc-600">{trainer.title || "Huấn luyện viên"}</p>
          {trainer.branch_name ? (
            <p className="mt-3 text-xs uppercase tracking-wide text-zinc-500">{trainer.branch_name}</p>
          ) : null}
          {trainer.years_experience > 0 ? (
            <p className="mt-2 text-sm text-zinc-400 light:text-zinc-600">{trainer.years_experience}+ năm kinh nghiệm</p>
          ) : null}
          {bookingStatus ? (
            <p className="mt-2 text-sm text-zinc-400 light:text-zinc-600">
              {bookingStatus.active_clients} học viên đang theo học
            </p>
          ) : null}
          {(trainer.views ?? 0) > 0 ? (
            <p className="mt-2 text-xs text-zinc-500">{trainer.views} lượt xem hồ sơ</p>
          ) : null}
          {training && primaryOwned ? (
            <Link
              href={`/packages/${primaryOwned.id}#chat`}
              className="mt-5 inline-flex items-center justify-center rounded-md bg-[#da1f27] px-4 py-2 text-sm font-semibold text-white hover:bg-[#e8353d]"
            >
              Nhắn tin cho HLV
            </Link>
          ) : null}
        </div>

        <div className="space-y-6">
          {trainer.bio ? (
            <section>
              <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">Giới thiệu</h2>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-zinc-300 light:text-zinc-600">{trainer.bio}</p>
            </section>
          ) : null}

          {specialties.length > 0 ? (
            <section>
              <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">Chuyên môn</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {specialties.map((s) => (
                  <span key={s} className="rounded-md border border-white/10 light:border-black/10 px-2.5 py-1 text-xs text-zinc-300 light:text-zinc-600">
                    {s}
                  </span>
                ))}
              </div>
            </section>
          ) : null}

          {trainer.certifications ? (
            <section>
              <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">Chứng chỉ</h2>
              <p className="mt-2 text-sm text-zinc-400 light:text-zinc-600">{trainer.certifications}</p>
            </section>
          ) : null}

          {trainer.result_images && trainer.result_images.length > 0 ? (
            <section>
              <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">Kết quả học viên</h2>
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {trainer.result_images.map((url) => (
                  <div key={url} className="aspect-square overflow-hidden rounded-lg border border-white/8 light:border-black/10 bg-[#111] light:bg-white">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={url} alt="" className="h-full w-full object-cover" />
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          <div className="flex flex-wrap gap-3 pt-2">
            {training && primaryOwned ? (
              <>
                <Link
                  href={`/packages/${primaryOwned.id}#chat`}
                  className="rounded-md bg-[#da1f27] px-4 py-2 text-sm font-semibold text-white hover:bg-[#e8353d]"
                >
                  Chat
                </Link>
                <Link
                  href={`/packages/${primaryOwned.id}`}
                  className="rounded-md border border-white/12 light:border-black/10 px-4 py-2 text-sm text-zinc-300 light:text-zinc-600 hover:border-white/25"
                >
                  Buổi tập &amp; bằng chứng
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/membership"
                  className="rounded-md border border-white/12 light:border-black/10 px-4 py-2 text-sm text-zinc-300 light:text-zinc-600 hover:border-white/25"
                >
                  Thẻ hội viên gym
                </Link>
                <Link
                  href="/tim-phong-tap"
                  className="rounded-md border border-white/12 light:border-black/10 px-4 py-2 text-sm text-zinc-300 light:text-zinc-600 hover:border-white/25"
                >
                  Tìm phòng tập
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      {packages.length > 0 ? (
        <section className="mt-10">
          <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">Gói PT</h2>
          <p className="mt-2 text-sm text-zinc-500">
            {training
              ? "Bạn đang tập cùng HLV này — có thể mua thêm gói bất cứ lúc nào, hoặc mở gói đang dùng."
              : "Gói buổi tập 1-1 do HLV này tự định giá."}
          </p>
          {blockNewClients ? (
            <p className="mt-3 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-sm text-amber-200">
              {bookingStatus?.booking_paused
                ? "HLV đang tạm dừng nhận lịch, chưa thể mua gói mới lúc này."
                : "HLV đã đạt số lượng học viên tối đa, tạm thời không nhận thêm học viên mới."}
            </p>
          ) : null}
          {buyError ? <p className="mt-2 text-sm text-[#ff8a90]">{buyError}</p> : null}
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {packages.map((p) => {
              const mine = ownedByCatalogId.get(p.id);
              return (
                <article
                  key={p.id}
                  className={`rounded-xl border p-4 ${
                    mine ? "border-[#da1f27]/35 bg-[#da1f27]/[0.07]" : "border-white/8 light:border-black/10 bg-[#141414] light:bg-white"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-white light:text-zinc-900">{p.title}</h3>
                    {mine ? (
                      <span className="shrink-0 rounded bg-[#da1f27] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                        Của bạn
                      </span>
                    ) : null}
                  </div>
                  {p.description ? <p className="mt-1 text-xs text-zinc-500">{p.description}</p> : null}
                  <p className="mt-3 text-sm text-zinc-400 light:text-zinc-600">
                    {p.session_count} buổi · hiệu lực {p.valid_days} ngày
                  </p>
                  {mine ? (
                    <>
                      <p className="mt-2 text-sm text-zinc-300 light:text-zinc-600">
                        <span className="font-semibold text-white light:text-zinc-900">
                          {mine.session_used}/{mine.session_total}
                        </span>{" "}
                        đã dùng · còn {mine.session_left}
                      </p>
                      <div className="mt-3 space-y-2">
                        <Link
                          href={`/packages/${mine.id}#chat`}
                          className="flex w-full items-center justify-center rounded-md bg-[#da1f27] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#e8353d]"
                        >
                          Chat
                        </Link>
                        <Link
                          href={`/packages/${mine.id}`}
                          className="flex w-full items-center justify-center rounded-md border border-white/14 px-3 py-1.5 text-xs text-zinc-300 light:text-zinc-600 hover:border-white/30"
                        >
                          Quản lý gói
                        </Link>
                      </div>
                    </>
                  ) : (
                    <>
                      <p className="mt-2 font-display text-xl text-white light:text-zinc-900">{formatVND(p.price)}</p>
                      <div className="mt-3 space-y-2">
                        <button
                          type="button"
                          disabled={busyKey !== null || blockNewClients}
                          onClick={() => void buyPackageVNPay(p.id)}
                          className="w-full rounded-md bg-[#da1f27] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#e8353d] disabled:opacity-50"
                        >
                          {blockNewClients ? "Đã đủ học viên" : busyKey === `vnpay-${p.id}` ? "…" : "Thanh toán VNPay"}
                        </button>
                        <button
                          type="button"
                          disabled={busyKey !== null || blockNewClients}
                          onClick={() => void buyPackageStripe(p.id)}
                          className="w-full rounded-md border border-white/14 px-3 py-1.5 text-xs text-zinc-300 light:text-zinc-600 hover:border-white/30 disabled:opacity-50"
                        >
                          {blockNewClients ? "Đã đủ học viên" : busyKey === `stripe-${p.id}` ? "…" : "Thanh toán Stripe"}
                        </button>
                      </div>
                    </>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      ) : null}

      <PublishedContent workouts={workouts} routines={routines} mealPlans={mealPlans} />
    </div>
  );
}

function ContentGrid({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">{title}</h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{children}</div>
    </section>
  );
}

function PublishedContent({
  workouts,
  routines,
  mealPlans,
}: {
  workouts: Workout[];
  routines: Routine[];
  mealPlans: MealPlan[];
}) {
  const empty = workouts.length === 0 && routines.length === 0 && mealPlans.length === 0;
  if (empty) return null;

  return (
    <div className="mt-8 border-t border-white/8 light:border-black/10 pt-6">
      <h2 className="font-display text-2xl text-white light:text-zinc-900">Nội dung do HLV này đăng</h2>

      {routines.length > 0 ? (
        <ContentGrid title="Giáo án">
          {routines.map((r) => (
            <Link
              key={r.id}
              href={`/routines/${r.id}`}
              className="group overflow-hidden rounded-xl border border-white/8 light:border-black/10 bg-[#141414] light:bg-white transition hover:border-[#da1f27]/30"
            >
              <div className="relative aspect-[16/9] bg-[#0c0c0c]">
                {r.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={r.image_url}
                    alt=""
                    className="h-full w-full object-cover opacity-85 transition group-hover:scale-[1.02] group-hover:opacity-95"
                  />
                ) : null}
              </div>
              <div className="p-4">
                <p className="font-semibold text-white light:text-zinc-900 group-hover:text-[#ff8a90]">{r.title}</p>
                <p className="mt-2 text-xs text-zinc-600">
                  {r.workout_count} buổi tập · {r.exercise_count} bài tập
                </p>
              </div>
            </Link>
          ))}
        </ContentGrid>
      ) : null}

      {workouts.length > 0 ? (
        <ContentGrid title="Buổi tập">
          {workouts.map((w) => (
            <Link
              key={w.id}
              href={`/workouts/${w.id}`}
              className="group overflow-hidden rounded-xl border border-white/8 light:border-black/10 bg-[#141414] light:bg-white transition hover:border-[#da1f27]/30"
            >
              <div className="relative aspect-[16/9] bg-[#0c0c0c]">
                {w.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={w.image_url}
                    alt=""
                    className="h-full w-full object-cover opacity-85 transition group-hover:scale-[1.02] group-hover:opacity-95"
                  />
                ) : null}
              </div>
              <div className="p-4">
                <p className="font-semibold text-white light:text-zinc-900 group-hover:text-[#ff8a90]">{w.title}</p>
                <p className="mt-2 text-xs text-zinc-600">
                  {w.exercise_count} bài tập · {w.total_sets} hiệp
                </p>
              </div>
            </Link>
          ))}
        </ContentGrid>
      ) : null}

      {mealPlans.length > 0 ? (
        <ContentGrid title="Thực đơn">
          {mealPlans.map((m) => (
            <Link
              key={m.id}
              href={`/meal-plans/${m.id}`}
              className="group rounded-xl border border-white/8 light:border-black/10 bg-[#141414] light:bg-white p-4 transition hover:border-[#da1f27]/30"
            >
              <p className="font-semibold text-white light:text-zinc-900 group-hover:text-[#ff8a90]">{m.title}</p>
              <p className="mt-2 text-xs text-zinc-600">
                {m.meal_count} bữa · {Math.round(m.total_calories)} kcal
              </p>
            </Link>
          ))}
        </ContentGrid>
      ) : null}
    </div>
  );
}
