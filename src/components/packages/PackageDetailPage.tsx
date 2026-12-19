"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import RequireAuth from "@/components/auth/RequireAuth";
import { useAuth } from "@/context/AuthProvider";
import {
  createPTReview,
  fetchPTPackageSessions,
  fetchPTSessionOffers,
  fetchUserPTPackage,
  type PTSessionLog,
  type PTSessionOffer,
  type UserPTPackage,
} from "@/lib/gym-commerce-api";
import PackageChatPanel from "@/components/packages/PackageChatPanel";
import BookSlotPanel from "@/components/packages/BookSlotPanel";
import RecurringBookingPanel from "@/components/packages/RecurringBookingPanel";
import SendContentPanel from "@/components/packages/SendContentPanel";
import { isPTUser } from "@/lib/user-utils";
import { friendlyApiMessage } from "@/lib/api";

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function RateSession({
  packageId,
  offerId,
  onDone,
}: {
  packageId: number;
  offerId: number;
  onDone: () => void;
}) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  async function submit() {
    setBusy(true);
    setErr(null);
    try {
      await createPTReview({
        user_pt_package_id: packageId,
        session_offer_id: offerId,
        rating,
        comment: comment || undefined,
      });
      setMsg("Đã gửi đánh giá.");
      onDone();
    } catch (e) {
      setErr(friendlyApiMessage(e, "Không gửi được đánh giá"));
    } finally {
      setBusy(false);
    }
  }

  if (msg) return <p className="mt-2 text-xs text-emerald-300">{msg}</p>;

  return (
    <div className="mt-3 rounded-lg border border-white/10 light:border-black/10 bg-black/30 p-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-zinc-400 light:text-zinc-600">Đánh giá buổi tập</p>
      <div className="mt-2 flex gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setRating(n)}
            className={`h-8 w-8 rounded text-sm font-bold ${
              n <= rating ? "bg-[#da1f27] text-white" : "bg-white/10 light:bg-black/10 text-zinc-500"
            }`}
          >
            {n}
          </button>
        ))}
      </div>
      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        rows={2}
        placeholder="Nhận xét (tuỳ chọn)"
        className="mt-2 w-full rounded border border-white/10 light:border-black/10 bg-black/40 px-2 py-1.5 text-sm text-white"
      />
      {err ? <p className="mt-1 text-xs text-[#ff8a90]">{err}</p> : null}
      <button
        type="button"
        disabled={busy}
        onClick={() => void submit()}
        className="mt-2 rounded-md bg-[#da1f27] px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
      >
        Gửi đánh giá
      </button>
    </div>
  );
}

function pkgStatusLabel(status: string) {
  switch (status) {
    case "active":
      return "Đang hiệu lực";
    case "pending":
      return "Chờ thanh toán";
    case "expired":
      return "Hết hạn";
    case "canceled":
      return "Đã hủy";
    default:
      return status;
  }
}

function offerStatusLabel(status: string) {
  switch (status) {
    case "pending":
      return "Chờ phản hồi";
    case "scheduled":
      return "Đã đặt lịch";
    case "awaiting_confirmation":
      return "Chờ xác nhận";
    case "completed":
      return "Hoàn thành";
    case "declined":
      return "Từ chối";
    case "cancelled":
      return "Đã hủy";
    default:
      return status;
  }
}

function PackageDetailBody() {
  const params = useParams();
  const id = Number(params?.id);
  const { user } = useAuth();
  const [pkg, setPkg] = useState<UserPTPackage | null>(null);
  const [sessions, setSessions] = useState<PTSessionLog[]>([]);
  const [offers, setOffers] = useState<PTSessionOffer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [ratedIds, setRatedIds] = useState<Record<number, boolean>>({});

  const reload = useCallback(async (opts?: { quiet?: boolean }) => {
    if (!id) return;
    if (!opts?.quiet) setLoading(true);
    setError(null);
    try {
      const [p, s, o] = await Promise.all([
        fetchUserPTPackage(id),
        fetchPTPackageSessions(id),
        fetchPTSessionOffers(id),
      ]);
      setPkg(p);
      setSessions(s.data || []);
      setOffers(o.data || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không tải được gói PT");
    } finally {
      if (!opts?.quiet) setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const isTrainerOwner =
    Boolean(user) &&
    isPTUser(user) &&
    pkg != null &&
    Number(user?.id) !== Number(pkg.user_id);

  const upcoming = offers.filter(
    (o) => o.status === "pending" || o.status === "scheduled" || o.status === "awaiting_confirmation",
  );
  const completedOffers = offers.filter((o) => o.status === "completed");
  const progressPct = pkg?.session_total
    ? Math.min(100, (pkg.session_used / pkg.session_total) * 100)
    : 0;
  const peerName = pkg
    ? isTrainerOwner
      ? pkg.student_name || pkg.student_email || `Học viên #${pkg.user_id}`
      : pkg.trainer_name || "HLV của bạn"
    : "";

  if (!id) {
    return <p className="p-8 text-sm text-[#ff8a90]">Gói không hợp lệ</p>;
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <Link
        href={isTrainerOwner ? "/pt/students" : "/packages"}
        className="text-xs uppercase tracking-wide text-zinc-500 hover:text-[#da1f27]"
      >
        ← Quay lại
      </Link>

      {loading && !pkg ? (
        <div className="mt-8 h-48 animate-pulse rounded-2xl bg-white/5 light:bg-black/5" />
      ) : pkg ? (
        <section className="relative mt-6 overflow-hidden rounded-2xl border border-[#da1f27]/30 bg-[linear-gradient(135deg,#1a0a0b_0%,#141414_50%,#0c0c0c_100%)]">
          <div className="pointer-events-none absolute inset-y-0 left-0 w-1.5 bg-[#da1f27]" aria-hidden />
          <div className="relative p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex min-w-0 items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#da1f27]/20 text-sm font-semibold text-[#ff8a90]">
                  {initials(peerName)}
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#ff8a90]">
                    {isTrainerOwner ? "Gói học viên" : "Gói PT của bạn"}
                  </p>
                  <h1 className="mt-1 font-display text-3xl tracking-wide text-white light:text-zinc-900 sm:text-4xl">
                    {(pkg.package_title || "GÓI PT").toUpperCase()}
                  </h1>
                  <p className="mt-2 text-sm text-zinc-400 light:text-zinc-600">
                    {isTrainerOwner ? "Học viên" : "HLV"}: {peerName}
                    {" · "}
                    {pkgStatusLabel(pkg.status)}
                    {pkg.expires_at
                      ? ` · hết hạn ${new Date(pkg.expires_at).toLocaleDateString("vi-VN")}`
                      : ""}
                  </p>
                </div>
              </div>
              <a
                href="#chat"
                className="rounded-md bg-[#da1f27] px-4 py-2 text-sm font-semibold text-white hover:bg-[#e8353d]"
              >
                Mở chat
              </a>
            </div>

            <div className="mt-6">
              <div className="flex items-end justify-between gap-3 text-sm">
                <p className="text-zinc-300 light:text-zinc-600">
                  <span className="font-display text-2xl text-white light:text-zinc-900">{pkg.session_used}</span>
                  <span className="text-zinc-500"> / {pkg.session_total} buổi đã dùng</span>
                </p>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#ff8a90]">
                  Còn {pkg.session_left} buổi
                </p>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10 light:bg-black/10">
                <div className="h-full rounded-full bg-[#da1f27]" style={{ width: `${progressPct}%` }} />
              </div>
              <p className="mt-3 text-xs text-zinc-500">
                Học viên chọn khung giờ trống → đặt lịch (tự khóa) → PT hoàn thành kèm bằng chứng → học viên xác nhận
                (hoặc từ chối). Nếu quên, hệ thống tự xác nhận sau 1 ngày.
              </p>
            </div>
          </div>
        </section>
      ) : null}

      {error ? <p className="mt-4 text-sm text-[#ff8a90]">{error}</p> : null}

      {pkg && !isTrainerOwner && pkg.status === "active" && pkg.trainer_profile_id ? (
        <>
          <BookSlotPanel
            packageId={pkg.id}
            trainerProfileId={pkg.trainer_profile_id}
            onBooked={() => void reload({ quiet: true })}
          />
          <RecurringBookingPanel packageId={pkg.id} trainerProfileId={pkg.trainer_profile_id} />
        </>
      ) : null}

      {pkg && isTrainerOwner && pkg.status === "active" && pkg.user_id != null ? (
        <SendContentPanel studentUserId={pkg.user_id} studentName={peerName} />
      ) : null}

      {pkg && user?.id != null ? (
        <PackageChatPanel
          packageId={pkg.id}
          myUserId={Number(user.id)}
          isTrainer={isTrainerOwner}
          peerName={peerName}
          canChatHint={pkg.status === "active"}
          onOffersChanged={() => void reload({ quiet: true })}
        />
      ) : null}

      <section className="mt-10">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-400 light:text-zinc-600">Lịch sắp tới</h2>
          {upcoming.length > 0 ? (
            <span className="rounded-full bg-white/8 light:bg-black/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-zinc-300 light:text-zinc-600">
              {upcoming.length} buổi
            </span>
          ) : null}
        </div>
        {upcoming.length === 0 ? (
          <p className="mt-3 text-sm text-zinc-600 light:text-zinc-500">Chưa có buổi đang chờ hoặc đã đặt lịch.</p>
        ) : (
          <ul className="mt-4 space-y-2">
            {upcoming.map((o) => (
              <li
                key={o.id}
                className={`rounded-xl border px-4 py-3 text-sm ${
                  o.status === "awaiting_confirmation"
                    ? "border-amber-500/40 bg-amber-500/[0.08]"
                    : o.status === "scheduled"
                      ? "border-[#da1f27]/35 bg-[#da1f27]/[0.07]"
                      : "border-white/8 light:border-black/10 bg-[#141414] light:bg-white"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold text-white light:text-zinc-900">
                    {new Date(o.starts_at).toLocaleString("vi-VN")}
                  </p>
                  <span className="rounded bg-white/10 light:bg-black/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-zinc-300 light:text-zinc-600">
                    {offerStatusLabel(o.status)}
                  </span>
                </div>
                {o.note ? <p className="mt-1 text-xs text-zinc-500">{o.note}</p> : null}
                {o.status === "scheduled" && isTrainerOwner ? (
                  <p className="mt-2 text-xs text-[#ff8a90]">
                    Tải ảnh bằng chứng trong chat để học viên xác nhận.
                  </p>
                ) : null}
                {o.status === "awaiting_confirmation" && !isTrainerOwner ? (
                  <p className="mt-2 text-xs text-amber-200">
                    Xác nhận hoặc từ chối bằng chứng trong chat để kết thúc buổi.
                  </p>
                ) : null}
                {o.status === "awaiting_confirmation" && isTrainerOwner ? (
                  <p className="mt-2 text-xs text-amber-200">Đang chờ học viên xác nhận.</p>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-10">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-400 light:text-zinc-600">Buổi đã hoàn thành</h2>
        {sessions.length === 0 ? (
          <p className="mt-3 text-sm text-zinc-600 light:text-zinc-500">Chưa có buổi nào hoàn thành.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {sessions.map((s) => (
              <li key={s.id} className="flex gap-3 overflow-hidden rounded-xl border border-white/8 light:border-black/10 bg-[#141414] light:bg-white">
                <a
                  href={s.proof_image_url}
                  target="_blank"
                  rel="noreferrer"
                  className="relative h-24 w-24 shrink-0 bg-[#0c0c0c] light:bg-white"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={s.proof_image_url} alt="" className="h-full w-full object-cover" />
                </a>
                <div className="min-w-0 flex-1 py-3 pr-3">
                  <p className="text-sm font-semibold text-white light:text-zinc-900">Buổi {s.session_index}</p>
                  <p className="mt-0.5 text-xs text-zinc-500">
                    {new Date(s.taught_at).toLocaleString("vi-VN")}
                  </p>
                  {s.note ? <p className="mt-1 text-xs text-zinc-400 light:text-zinc-600">{s.note}</p> : null}
                </div>
              </li>
            ))}
          </ul>
        )}

        {!isTrainerOwner && completedOffers.length > 0 ? (
          <div className="mt-6 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-zinc-500">Đánh giá PT</h3>
            {completedOffers.slice(0, 5).map((o) =>
              ratedIds[o.id] ? (
                <p key={o.id} className="text-xs text-emerald-300">
                  Đã đánh giá buổi {new Date(o.starts_at).toLocaleString("vi-VN")}
                </p>
              ) : (
                <div key={o.id} className="rounded-xl border border-white/8 light:border-black/10 bg-[#141414] light:bg-white px-4 py-3">
                  <p className="text-sm text-white light:text-zinc-900">{new Date(o.starts_at).toLocaleString("vi-VN")}</p>
                  <RateSession
                    packageId={id}
                    offerId={o.id}
                    onDone={() => setRatedIds((prev) => ({ ...prev, [o.id]: true }))}
                  />
                </div>
              ),
            )}
          </div>
        ) : null}
      </section>
    </div>
  );
}

export default function PackageDetailPage() {
  return (
    <RequireAuth>
      <PackageDetailBody />
    </RequireAuth>
  );
}
