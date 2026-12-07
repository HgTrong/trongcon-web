"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  acceptPTSessionOffer,
  cancelPTSessionOffer,
  completePTSessionOffer,
  confirmPTSessionOffer,
  createPTSessionOffer,
  declinePTSessionOffer,
  fetchPTPackageMessages,
  fetchPTSessionOffers,
  logSessionDirect,
  markPTSessionNoShow,
  rejectPTSessionOfferProof,
  reschedulePTSessionOffer,
  sendPTPackageMessage,
  type PTChatMessage,
  type PTSessionOffer,
} from "@/lib/gym-commerce-api";
import { uploadUserFile } from "@/lib/upload-api";
import { ApiError } from "@/lib/api";
import { useAuth } from "@/context/AuthProvider";
import { useToast } from "@/context/ToastProvider";
import UserAvatar from "@/components/profile/UserAvatar";

type Props = {
  packageId: number;
  myUserId: number;
  isTrainer?: boolean;
  peerName?: string;
  canChatHint?: boolean;
  onOffersChanged?: () => void;
};

function toLocalInputValue(d: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function statusLabel(status: string) {
  switch (status) {
    case "pending":
      return "Chờ phản hồi";
    case "scheduled":
      return "Đã đặt lịch";
    case "awaiting_confirmation":
      return "Chờ xác nhận";
    case "completed":
      return "Hoàn thành";
    case "no_show":
      return "Vắng mặt";
    case "declined":
      return "Từ chối";
    case "cancelled":
      return "Đã hủy";
    default:
      return status;
  }
}

const SHARED_CONTENT_INFO: Record<string, { label: string; href: (id: number) => string }> = {
  workout: { label: "Buổi tập", href: (id) => `/workouts/${id}` },
  routine: { label: "Giáo án", href: (id) => `/routines/${id}` },
  meal_plan: { label: "Thực đơn", href: (id) => `/meal-plans/${id}` },
};

function statusTone(status: string) {
  switch (status) {
    case "scheduled":
      return "bg-emerald-500/15 text-emerald-300 border-emerald-500/30";
    case "awaiting_confirmation":
      return "bg-amber-500/15 text-amber-300 border-amber-500/35";
    case "completed":
      return "bg-white/10 light:bg-black/10 text-zinc-300 light:text-zinc-600 border-white/15";
    case "no_show":
      return "bg-orange-500/15 text-orange-300 border-orange-500/35";
    case "declined":
    case "cancelled":
      return "bg-zinc-500/15 text-zinc-400 border-zinc-500/25";
    default:
      return "bg-[#da1f27]/15 text-[#ff8a90] border-[#da1f27]/35";
  }
}

function ChatBubbleAvatar({
  name,
  picture,
  mine,
}: {
  name?: string;
  picture?: string;
  mine?: boolean;
}) {
  return (
    <UserAvatar
      user={{
        name: name || (mine ? "Bạn" : "Người dùng"),
        first_name: "",
        email: "",
        profile_picture: picture,
      }}
      size="sm"
      className={mine ? "ring-1 ring-[#da1f27]/40" : "ring-1 ring-white/10 light:ring-black/10"}
    />
  );
}

export default function PackageChatPanel({
  packageId,
  myUserId,
  isTrainer,
  peerName,
  onOffersChanged,
}: Props) {
  const { user } = useAuth();
  const toast = useToast();
  const [messages, setMessages] = useState<PTChatMessage[]>([]);
  const [offersById, setOffersById] = useState<Record<number, PTSessionOffer>>({});
  const [canSend, setCanSend] = useState(false);
  const [text, setText] = useState("");
  const [startsAt, setStartsAt] = useState(() => {
    const d = new Date();
    d.setHours(d.getHours() + 2, 0, 0, 0);
    return toLocalInputValue(d);
  });
  const [offerNote, setOfferNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [proposing, setProposing] = useState(false);
  const [actionKey, setActionKey] = useState<string | null>(null);
  const [completeFile, setCompleteFile] = useState<Record<number, File | null>>({});
  const [reschedulingId, setReschedulingId] = useState<number | null>(null);
  const [rescheduleValue, setRescheduleValue] = useState("");
  const [loading, setLoading] = useState(true);
  const [showLogForm, setShowLogForm] = useState(false);
  const [logTaughtAt, setLogTaughtAt] = useState(() => toLocalInputValue(new Date()));
  const [logNote, setLogNote] = useState("");
  const [logFile, setLogFile] = useState<File | null>(null);
  const [logging, setLogging] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const lastIdRef = useRef(0);

  const myName =
    user?.name?.trim() ||
    [user?.first_name, user?.last_name].filter(Boolean).join(" ").trim() ||
    "Bạn";
  const myPicture = user?.profile_picture?.trim() || "";

  const scrollBottom = useCallback(() => {
    // Scroll only the message list itself — scrollIntoView() would also drag
    // the whole page down to bring this container into the window's view.
    const el = scrollContainerRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, []);

  const mergeOffers = useCallback((list: PTSessionOffer[]) => {
    setOffersById((prev) => {
      const next = { ...prev };
      for (const o of list) next[o.id] = o;
      return next;
    });
  }, []);

  const refreshOffers = useCallback(async () => {
    const res = await fetchPTSessionOffers(packageId);
    mergeOffers(res.data || []);
  }, [packageId, mergeOffers]);

  const loadAll = useCallback(async () => {
    const [msgRes] = await Promise.all([fetchPTPackageMessages(packageId, { limit: 100 }), refreshOffers()]);
    setMessages(msgRes.data || []);
    setCanSend(Boolean(msgRes.can_send));
    lastIdRef.current = msgRes.data?.length ? msgRes.data[msgRes.data.length - 1].id : 0;
    const fromMsgs = (msgRes.data || [])
      .map((m) => m.session_offer)
      .filter((o): o is PTSessionOffer => Boolean(o));
    if (fromMsgs.length) mergeOffers(fromMsgs);
  }, [packageId, refreshOffers, mergeOffers]);

  const pollNew = useCallback(async () => {
    const after = lastIdRef.current;
    const [msgRes] = await Promise.all([
      fetchPTPackageMessages(packageId, { after_id: after || undefined, limit: 50 }),
      refreshOffers(),
    ]);
    setCanSend(Boolean(msgRes.can_send));
    const fromMsgs = (msgRes.data || [])
      .map((m) => m.session_offer)
      .filter((o): o is PTSessionOffer => Boolean(o));
    if (fromMsgs.length) mergeOffers(fromMsgs);
    if (!msgRes.data?.length) return;
    setMessages((prev) => {
      const seen = new Set(prev.map((m) => m.id));
      const added = msgRes.data.filter((m) => !seen.has(m.id));
      if (!added.length) return prev;
      return [...prev, ...added];
    });
    lastIdRef.current = msgRes.data[msgRes.data.length - 1].id;
  }, [packageId, refreshOffers, mergeOffers]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    loadAll()
      .catch((e) => {
        if (!cancelled) setError(e instanceof Error ? e.message : "Không tải được chat");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [loadAll]);

  useEffect(() => {
    scrollBottom();
  }, [messages, scrollBottom]);

  useEffect(() => {
    const t = window.setInterval(() => {
      void pollNew().catch(() => {});
    }, 4000);
    return () => window.clearInterval(t);
  }, [pollNew]);

  async function onSend(e: React.FormEvent) {
    e.preventDefault();
    const body = text.trim();
    if (!body || sending) return;
    setSending(true);
    setError(null);
    try {
      const msg = await sendPTPackageMessage(packageId, body);
      setText("");
      setMessages((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]));
      lastIdRef.current = Math.max(lastIdRef.current, msg.id);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : err instanceof Error ? err.message : "Gửi tin nhắn thất bại");
    } finally {
      setSending(false);
    }
  }

  async function onPropose(e: React.FormEvent) {
    e.preventDefault();
    if (!startsAt || proposing) return;
    setProposing(true);
    setError(null);
    try {
      const offer = await createPTSessionOffer(packageId, {
        starts_at: new Date(startsAt).toISOString(),
        note: offerNote.trim() || undefined,
      });
      mergeOffers([offer]);
      setOfferNote("");
      await loadAll();
      onOffersChanged?.();
      toast.success("Đã gửi đề xuất buổi tập");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : err instanceof Error ? err.message : "Đề xuất lịch thất bại");
    } finally {
      setProposing(false);
    }
  }

  async function onLogDirect(e: React.FormEvent) {
    e.preventDefault();
    if (!logFile || logging) return;
    setLogging(true);
    setError(null);
    try {
      const url = await uploadUserFile(logFile, "common");
      const offer = await logSessionDirect(packageId, {
        taught_at: logTaughtAt ? new Date(logTaughtAt).toISOString() : undefined,
        proof_image_url: url,
        note: logNote.trim() || undefined,
      });
      mergeOffers([offer]);
      setLogNote("");
      setLogFile(null);
      setShowLogForm(false);
      await loadAll();
      onOffersChanged?.();
      toast.success("Đã ghi nhận buổi tập — chờ học viên hoặc admin xác nhận");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : err instanceof Error ? err.message : "Ghi nhận buổi tập thất bại");
    } finally {
      setLogging(false);
    }
  }

  async function runOfferAction(key: string, fn: () => Promise<PTSessionOffer>, successMessage?: string) {
    setActionKey(key);
    setError(null);
    try {
      const offer = await fn();
      mergeOffers([offer]);
      onOffersChanged?.();
      if (successMessage) toast.success(successMessage);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : err instanceof Error ? err.message : "Thao tác thất bại");
    } finally {
      setActionKey(null);
    }
  }

  async function onComplete(offerId: number) {
    const file = completeFile[offerId];
    if (!file) {
      setError("Cần ảnh bằng chứng để hoàn thành buổi tập");
      return;
    }
    setActionKey(`complete-${offerId}`);
    setError(null);
    try {
      const url = await uploadUserFile(file, "common");
      const offer = await completePTSessionOffer(packageId, offerId, { proof_image_url: url });
      mergeOffers([offer]);
      setCompleteFile((prev) => ({ ...prev, [offerId]: null }));
      onOffersChanged?.();
      toast.success("Đã gửi bằng chứng — chờ học viên xác nhận");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : err instanceof Error ? err.message : "Gửi bằng chứng thất bại");
    } finally {
      setActionKey(null);
    }
  }

  async function onConfirm(offerId: number) {
    setActionKey(`confirm-${offerId}`);
    setError(null);
    try {
      const offer = await confirmPTSessionOffer(packageId, offerId);
      mergeOffers([offer]);
      onOffersChanged?.();
      toast.success("Đã xác nhận buổi tập");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : err instanceof Error ? err.message : "Xác nhận thất bại");
    } finally {
      setActionKey(null);
    }
  }

  function openReschedule(offer: PTSessionOffer) {
    setReschedulingId(offer.id);
    setRescheduleValue(toLocalInputValue(new Date(offer.starts_at)));
  }

  async function onReschedule(offerId: number) {
    if (!rescheduleValue) return;
    setActionKey(`reschedule-${offerId}`);
    setError(null);
    try {
      const offer = await reschedulePTSessionOffer(packageId, offerId, new Date(rescheduleValue).toISOString());
      mergeOffers([offer]);
      setReschedulingId(null);
      onOffersChanged?.();
      toast.success("Đã đổi lịch buổi tập");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : err instanceof Error ? err.message : "Đổi lịch thất bại");
    } finally {
      setActionKey(null);
    }
  }

  async function onRejectProof(offerId: number) {
    setActionKey(`reject-${offerId}`);
    setError(null);
    try {
      const offer = await rejectPTSessionOfferProof(packageId, offerId);
      mergeOffers([offer]);
      onOffersChanged?.();
      toast.success("Đã từ chối bằng chứng — HLV cần gửi lại");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : err instanceof Error ? err.message : "Từ chối thất bại");
    } finally {
      setActionKey(null);
    }
  }

  const resolvedMessages = useMemo(() => {
    return messages.map((m) => {
      const oid = m.session_offer_id || m.session_offer?.id;
      if (!oid) return m;
      const live = offersById[oid];
      if (!live) return m;
      return { ...m, session_offer: live, message_type: m.message_type || "session_offer" };
    });
  }, [messages, offersById]);

  return (
    <section id="chat" className="mt-10 scroll-mt-24">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl tracking-wide text-white light:text-zinc-900">CHAT</h2>
          <p className="mt-1 text-xs text-zinc-500">
            {peerName ? `Trò chuyện với ${peerName}` : "Tin nhắn gói PT"} · đề xuất → chấp nhận → bằng chứng → học viên
            xác nhận
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-white/10 light:border-black/10 bg-[linear-gradient(180deg,#161616_0%,#101010_100%)] shadow-[0_20px_60px_rgba(0,0,0,0.35)]">
        <form
          onSubmit={(e) => void onPropose(e)}
          className="border-b border-white/8 light:border-black/10 bg-[#da1f27]/[0.06] px-4 py-4 sm:px-5"
        >
          <div className="flex items-center gap-2">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#da1f27]/20 text-[10px] font-bold text-[#ff8a90]">
              1:1
            </span>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#ff8a90]">Đề xuất buổi tập</p>
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_auto]">
            <label className="block">
              <span className="mb-1 block text-[10px] uppercase tracking-wide text-zinc-500">Ngày & giờ</span>
              <input
                type="datetime-local"
                value={startsAt}
                onChange={(e) => setStartsAt(e.target.value)}
                disabled={!canSend || proposing}
                className="w-full rounded-xl border border-white/12 light:border-black/10 bg-black/50 px-3 py-2.5 text-sm text-white outline-none ring-[#da1f27]/0 transition focus:border-[#da1f27]/50 focus:ring-2 focus:ring-[#da1f27]/25 disabled:opacity-50 [color-scheme:dark]"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-[10px] uppercase tracking-wide text-zinc-500">Ghi chú</span>
              <input
                value={offerNote}
                onChange={(e) => setOfferNote(e.target.value)}
                disabled={!canSend || proposing}
                placeholder="Nội dung buổi / phòng tập (tuỳ chọn)"
                className="w-full rounded-xl border border-white/12 light:border-black/10 bg-black/50 px-3 py-2.5 text-sm text-white placeholder:text-zinc-600 outline-none focus:border-[#da1f27]/50 focus:ring-2 focus:ring-[#da1f27]/25 disabled:opacity-50"
              />
            </label>
            <div className="flex items-end">
              <button
                type="submit"
                disabled={!canSend || proposing || !startsAt}
                className="w-full rounded-xl bg-[#da1f27] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#e8353d] disabled:opacity-50 sm:w-auto"
              >
                {proposing ? "Đang gửi…" : "Đề xuất"}
              </button>
            </div>
          </div>
        </form>

        {isTrainer ? (
          <div className="border-b border-white/8 light:border-black/10 bg-white/[0.03] light:bg-black/5 px-4 py-4 sm:px-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-zinc-300 light:text-zinc-600">
                  Học viên hẹn ngoài app (Zalo, điện thoại)?
                </p>
                <p className="mt-0.5 text-xs text-zinc-500">
                  Không cần đề xuất lịch ở trên — ghi nhận buổi đã dạy trực tiếp kèm ảnh.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowLogForm((v) => !v)}
                className="shrink-0 rounded-lg border border-white/20 bg-white/5 light:bg-black/5 px-4 py-2.5 text-sm font-semibold text-white light:text-zinc-900 transition hover:border-[#da1f27]/50 hover:bg-[#da1f27]/10"
              >
                {showLogForm ? "− Đóng" : "+ Ghi nhận buổi đã dạy"}
              </button>
            </div>
            {showLogForm ? (
              <form onSubmit={(e) => void onLogDirect(e)} className="mt-3 space-y-2">
                <p className="text-xs text-zinc-500">
                  Dùng khi hai bên đã hẹn và tập ngoài app (ví dụ qua Zalo) — ghi nhận trực tiếp kèm ảnh, học viên
                  hoặc admin sẽ xác nhận sau.
                </p>
                <div className="grid gap-2 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-1 block text-[10px] uppercase tracking-wide text-zinc-500">
                      Đã dạy lúc
                    </span>
                    <input
                      type="datetime-local"
                      value={logTaughtAt}
                      onChange={(e) => setLogTaughtAt(e.target.value)}
                      max={toLocalInputValue(new Date())}
                      className="w-full rounded-xl border border-white/12 light:border-black/10 bg-black/50 px-3 py-2.5 text-sm text-white outline-none focus:border-[#da1f27]/50 focus:ring-2 focus:ring-[#da1f27]/25 [color-scheme:dark]"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-[10px] uppercase tracking-wide text-zinc-500">
                      Ảnh bằng chứng
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={(e) => setLogFile(e.target.files?.[0] || null)}
                      className="block w-full text-xs text-zinc-300 light:text-zinc-600 file:mr-2 file:rounded-lg file:border-0 file:bg-white/10 file:px-2 file:py-1.5 file:text-white"
                    />
                  </label>
                </div>
                <input
                  value={logNote}
                  onChange={(e) => setLogNote(e.target.value)}
                  placeholder="Ghi chú (tuỳ chọn)"
                  className="w-full rounded-xl border border-white/12 light:border-black/10 bg-black/50 px-3 py-2.5 text-sm text-white placeholder:text-zinc-600 outline-none focus:border-[#da1f27]/50 focus:ring-2 focus:ring-[#da1f27]/25"
                />
                <button
                  type="submit"
                  disabled={logging || !logFile}
                  className="rounded-xl bg-[#da1f27] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#e8353d] disabled:opacity-50"
                >
                  {logging ? "Đang gửi…" : "Ghi nhận buổi"}
                </button>
              </form>
            ) : null}
          </div>
        ) : null}

        <div ref={scrollContainerRef} className="flex max-h-[30rem] min-h-[16rem] flex-col gap-3 overflow-y-auto px-3 py-4 sm:px-5">
          {loading ? (
            <p className="py-8 text-center text-xs text-zinc-600">Đang tải tin nhắn…</p>
          ) : resolvedMessages.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/10 light:border-black/10 px-4 py-10 text-center">
              <p className="text-sm text-zinc-400 light:text-zinc-600">Chưa có tin nhắn</p>
              <p className="mt-1 text-xs text-zinc-600">Đề xuất buổi tập hoặc gửi lời chào nhanh.</p>
            </div>
          ) : (
            resolvedMessages.map((m) => {
              const mine = Number(m.sender_user_id) === Number(myUserId);
              const isOffer = m.message_type === "session_offer" || Boolean(m.session_offer);
              const offer = m.session_offer;
              const isContentShare = m.message_type === "content_share" && Boolean(m.shared_content_type) && m.shared_content_id != null;
              const displayName = mine ? myName : m.sender_name || peerName || "Đối phương";
              const picture = mine ? myPicture || m.sender_avatar_url : m.sender_avatar_url;

              if (isOffer && offer) {
                const isProposer = Number(offer.proposed_by_user_id) === Number(myUserId);
                const isStudent = Number(myUserId) === Number(offer.student_user_id);
                const pending = offer.status === "pending";
                const scheduled = offer.status === "scheduled";
                const awaiting = offer.status === "awaiting_confirmation";
                return (
                  <div key={m.id} className={`flex items-end gap-2 ${mine ? "flex-row-reverse" : ""}`}>
                    <ChatBubbleAvatar name={displayName} picture={picture} mine={mine} />
                    <div className="max-w-[min(92%,28rem)] rounded-2xl border border-[#da1f27]/30 bg-[#1a0c0d] px-3.5 py-3 shadow-[0_8px_24px_rgba(218,31,39,0.08)]">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#ff8a90]">
                          Đề xuất buổi tập
                        </p>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold tracking-wide ${statusTone(offer.status)}`}
                        >
                          {statusLabel(offer.status)}
                        </span>
                      </div>
                      <p className="mt-2 font-display text-xl tracking-wide text-white">
                        {new Date(offer.starts_at).toLocaleString("vi-VN", {
                          weekday: "short",
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                      {offer.note ? <p className="mt-1 text-xs leading-relaxed text-zinc-400">{offer.note}</p> : null}
                      <p className="mt-2 text-[10px] text-zinc-600">
                        {mine ? "Bạn đã đề xuất" : `Từ ${displayName}`}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-2">
                        {pending && !isProposer ? (
                          <>
                            <button
                              type="button"
                              disabled={actionKey !== null}
                              onClick={() =>
                                void runOfferAction(
                                  `accept-${offer.id}`,
                                  () => acceptPTSessionOffer(packageId, offer.id),
                                  "Đã chấp nhận buổi tập",
                                )
                              }
                              className="rounded-lg bg-[#da1f27] px-3 py-1.5 text-[11px] font-semibold text-white disabled:opacity-50"
                            >
                              {actionKey === `accept-${offer.id}` ? "…" : "Chấp nhận"}
                            </button>
                            <button
                              type="button"
                              disabled={actionKey !== null}
                              onClick={() =>
                                void runOfferAction(
                                  `decline-${offer.id}`,
                                  () => declinePTSessionOffer(packageId, offer.id),
                                  "Đã từ chối đề xuất",
                                )
                              }
                              className="rounded-lg border border-white/14 px-3 py-1.5 text-[11px] text-zinc-300 light:text-zinc-600 disabled:opacity-50"
                            >
                              {actionKey === `decline-${offer.id}` ? "…" : "Từ chối"}
                            </button>
                          </>
                        ) : null}
                        {/* A pending offer is only the proposer's to retract (the other side
                            should decline); once scheduled, either side agreed to it, so either
                            side may cancel — mirrors the backend's CancelSessionOffer rule. */}
                        {(pending && isProposer) || scheduled ? (
                          <button
                            type="button"
                            disabled={actionKey !== null}
                            onClick={() =>
                              void runOfferAction(
                                `cancel-${offer.id}`,
                                () => cancelPTSessionOffer(packageId, offer.id),
                                pending ? "Đã rút đề xuất" : "Đã hủy buổi tập",
                              )
                            }
                            className="rounded-lg border border-white/14 px-3 py-1.5 text-[11px] text-zinc-300 light:text-zinc-600 disabled:opacity-50"
                          >
                            {actionKey === `cancel-${offer.id}` ? "…" : pending ? "Hủy đề xuất" : "Hủy buổi"}
                          </button>
                        ) : null}
                        {scheduled ? (
                          <button
                            type="button"
                            disabled={actionKey !== null}
                            onClick={() =>
                              reschedulingId === offer.id ? setReschedulingId(null) : openReschedule(offer)
                            }
                            className="rounded-lg border border-white/14 px-3 py-1.5 text-[11px] text-zinc-300 light:text-zinc-600 disabled:opacity-50"
                          >
                            {reschedulingId === offer.id ? "Đóng" : "Đổi lịch"}
                          </button>
                        ) : null}
                      </div>

                      {scheduled && reschedulingId === offer.id ? (
                        <div className="mt-3 flex flex-wrap items-end gap-2 rounded-xl border border-white/10 light:border-black/10 bg-black/30 p-3">
                          <label className="block">
                            <span className="mb-1 block text-[10px] uppercase tracking-wide text-zinc-500">
                              Giờ mới
                            </span>
                            <input
                              type="datetime-local"
                              value={rescheduleValue}
                              onChange={(e) => setRescheduleValue(e.target.value)}
                              className="rounded-xl border border-white/12 light:border-black/10 bg-black/50 px-3 py-2 text-sm text-white outline-none focus:border-[#da1f27]/50 focus:ring-2 focus:ring-[#da1f27]/25 [color-scheme:dark]"
                            />
                          </label>
                          <button
                            type="button"
                            disabled={actionKey !== null || !rescheduleValue}
                            onClick={() => void onReschedule(offer.id)}
                            className="rounded-lg bg-[#da1f27] px-3 py-1.5 text-[11px] font-semibold text-white disabled:opacity-50"
                          >
                            {actionKey === `reschedule-${offer.id}` ? "…" : "Xác nhận giờ mới"}
                          </button>
                        </div>
                      ) : null}

                      {scheduled && isTrainer ? (
                        <div className="mt-3 space-y-2 rounded-xl border border-white/10 light:border-black/10 bg-black/30 p-3">
                          <p className="text-[11px] font-medium text-zinc-300 light:text-zinc-600">
                            Tải ảnh bằng chứng để học viên xác nhận
                          </p>
                          <input
                            type="file"
                            accept="image/*"
                            capture="environment"
                            onChange={(e) =>
                              setCompleteFile((prev) => ({
                                ...prev,
                                [offer.id]: e.target.files?.[0] || null,
                              }))
                            }
                            className="block w-full text-xs text-zinc-300 light:text-zinc-600 file:mr-2 file:rounded-lg file:border-0 file:bg-white/10 file:px-2 file:py-1.5 file:text-white"
                          />
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              disabled={actionKey !== null || !completeFile[offer.id]}
                              onClick={() => void onComplete(offer.id)}
                              className="rounded-lg bg-[#da1f27] px-3 py-1.5 text-[11px] font-semibold text-white disabled:opacity-50"
                            >
                              {actionKey === `complete-${offer.id}` ? "…" : "Gửi bằng chứng"}
                            </button>
                            <button
                              type="button"
                              disabled={actionKey !== null}
                              onClick={() => {
                                if (!window.confirm("Đánh dấu học viên vắng mặt? Sẽ trừ 1 buổi trong gói.")) return;
                                void runOfferAction(
                                  `noshow-${offer.id}`,
                                  () => markPTSessionNoShow(packageId, offer.id),
                                  "Đã đánh dấu vắng mặt",
                                );
                              }}
                              className="rounded-lg border border-orange-500/40 px-3 py-1.5 text-[11px] font-semibold text-orange-200 disabled:opacity-50"
                            >
                              {actionKey === `noshow-${offer.id}` ? "…" : "Vắng mặt (−1 buổi)"}
                            </button>
                          </div>
                        </div>
                      ) : null}

                      {awaiting ? (
                        <div className="mt-3 space-y-2 rounded-xl border border-amber-500/25 bg-amber-500/10 p-3">
                          {offer.proof_image_url ? (
                            <a
                              href={offer.proof_image_url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-block text-[11px] text-amber-200 hover:underline"
                            >
                              Xem bằng chứng đã gửi
                            </a>
                          ) : null}
                          {isStudent ? (
                            <>
                              <p className="text-[11px] font-medium text-amber-100">
                                Xác nhận buổi này (+1 buổi đã dùng), hoặc từ chối để HLV gửi lại bằng chứng.
                              </p>
                              <div className="flex flex-wrap gap-2">
                                <button
                                  type="button"
                                  disabled={actionKey !== null}
                                  onClick={() => void onConfirm(offer.id)}
                                  className="rounded-lg bg-[#da1f27] px-3 py-1.5 text-[11px] font-semibold text-white disabled:opacity-50"
                                >
                                  {actionKey === `confirm-${offer.id}` ? "…" : "Xác nhận +1 buổi"}
                                </button>
                                <button
                                  type="button"
                                  disabled={actionKey !== null}
                                  onClick={() => void onRejectProof(offer.id)}
                                  className="rounded-lg border border-white/14 px-3 py-1.5 text-[11px] text-zinc-300 light:text-zinc-600 disabled:opacity-50"
                                >
                                  {actionKey === `reject-${offer.id}` ? "…" : "Từ chối bằng chứng"}
                                </button>
                              </div>
                            </>
                          ) : (
                            <p className="text-[11px] text-amber-100/90">
                              Đang chờ học viên xác nhận trước khi tính buổi.
                            </p>
                          )}
                        </div>
                      ) : null}

                      {offer.status === "completed" && offer.proof_image_url ? (
                        <a
                          href={offer.proof_image_url}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-2 inline-block text-[11px] text-[#ff8a90] hover:underline"
                        >
                          Buổi {offer.session_index} đã hoàn thành — xem bằng chứng
                        </a>
                      ) : null}
                    </div>
                  </div>
                );
              }

              if (isContentShare) {
                const info = SHARED_CONTENT_INFO[m.shared_content_type as string];
                return (
                  <div key={m.id} className={`flex items-end gap-2 ${mine ? "flex-row-reverse" : ""}`}>
                    <ChatBubbleAvatar name={displayName} picture={picture} mine={mine} />
                    <div className="max-w-[min(92%,28rem)] rounded-2xl border border-[#da1f27]/30 bg-[#1a0c0d] px-3.5 py-3">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#ff8a90]">
                        Tài liệu được gửi riêng
                      </p>
                      <p className="mt-1.5 text-sm font-semibold text-white light:text-zinc-900">{m.body.replace(/^Đã gửi cho bạn:\s*/, "")}</p>
                      {info ? (
                        <Link
                          href={info.href(m.shared_content_id as number)}
                          className="mt-2 inline-flex items-center gap-1 rounded-lg bg-[#da1f27] px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[#e8353d]"
                        >
                          Xem {info.label.toLowerCase()} →
                        </Link>
                      ) : null}
                      <p className="mt-2 text-[10px] text-zinc-600">
                        {new Date(m.created_at).toLocaleString("vi-VN", {
                          hour: "2-digit",
                          minute: "2-digit",
                          day: "numeric",
                          month: "short",
                        })}
                      </p>
                    </div>
                  </div>
                );
              }

              return (
                <div key={m.id} className={`flex items-end gap-2 ${mine ? "flex-row-reverse" : ""}`}>
                  <ChatBubbleAvatar name={displayName} picture={picture} mine={mine} />
                  <div
                    className={`max-w-[min(85%,24rem)] rounded-2xl px-3.5 py-2.5 text-sm shadow-sm ${
                      mine
                        ? "rounded-br-md bg-[#da1f27] text-white"
                        : "rounded-bl-md border border-white/8 light:border-black/10 bg-white/[0.06] light:bg-black/5 text-zinc-100 light:text-zinc-900"
                    }`}
                  >
                    {!mine ? (
                      <p className="mb-0.5 text-[10px] font-medium uppercase tracking-wide text-zinc-500">
                        {displayName}
                      </p>
                    ) : null}
                    <p className="whitespace-pre-wrap break-words leading-relaxed">{m.body}</p>
                    <p className={`mt-1 text-[10px] ${mine ? "text-white/55" : "text-zinc-600"}`}>
                      {new Date(m.created_at).toLocaleString("vi-VN", {
                        hour: "2-digit",
                        minute: "2-digit",
                        day: "numeric",
                        month: "short",
                      })}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {error ? (
          <p className="border-t border-white/8 light:border-black/10 bg-[#da1f27]/10 px-4 py-2 text-xs text-[#ff8a90]">{error}</p>
        ) : null}

        <form
          onSubmit={(e) => void onSend(e)}
          className="flex items-center gap-2 border-t border-white/8 light:border-black/10 bg-black/30 p-3 sm:p-4"
        >
          <ChatBubbleAvatar name={myName} picture={myPicture} mine />
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={!canSend || sending}
            placeholder={canSend ? "Nhập tin nhắn…" : "Chat đã đóng (gói không còn hiệu lực)"}
            maxLength={4000}
            className="min-w-0 flex-1 rounded-xl border border-white/12 light:border-black/10 bg-black/40 px-3 py-2.5 text-sm text-white placeholder:text-zinc-600 outline-none focus:border-[#da1f27]/45 focus:ring-2 focus:ring-[#da1f27]/20 disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={!canSend || sending || !text.trim()}
            className="shrink-0 rounded-xl bg-[#da1f27] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#e8353d] disabled:opacity-50"
          >
            {sending ? "…" : "Gửi"}
          </button>
        </form>
      </div>
    </section>
  );
}
