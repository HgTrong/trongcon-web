"use client";

import { useCallback, useEffect, useState } from "react";
import { useToast } from "@/context/ToastProvider";
import {
  listShareableStudents,
  listShareRecipients,
  shareContent,
  unshareContent,
  type ShareableStudent,
  type ShareContentType,
  type ShareRecipient,
} from "@/lib/content-share-api";

export default function ShareContentModal({
  contentType,
  contentId,
  contentTitle,
  onClose,
}: {
  contentType: ShareContentType;
  contentId: number;
  contentTitle: string;
  onClose: () => void;
}) {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [students, setStudents] = useState<ShareableStudent[]>([]);
  const [recipients, setRecipients] = useState<ShareRecipient[]>([]);
  const [busyId, setBusyId] = useState<number | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([listShareableStudents(), listShareRecipients(contentType, contentId)])
      .then(([s, r]) => {
        setStudents(s.data || []);
        setRecipients(r.data || []);
      })
      .catch((err) => toast.error(err instanceof Error ? err.message : "Không tải được danh sách học viên"))
      .finally(() => setLoading(false));
  }, [contentType, contentId, toast]);

  useEffect(() => {
    load();
  }, [load]);

  const sharedIds = new Set(recipients.map((r) => r.recipient_user_id));

  const handleShare = async (studentId: number) => {
    setBusyId(studentId);
    try {
      await shareContent(contentType, contentId, studentId);
      toast.success("Đã gửi riêng cho học viên");
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Không gửi được");
    } finally {
      setBusyId(null);
    }
  };

  const handleUnshare = async (studentId: number) => {
    setBusyId(studentId);
    try {
      await unshareContent(contentType, contentId, studentId);
      toast.success("Đã thu hồi chia sẻ");
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Không thu hồi được");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-4 backdrop-blur-sm sm:items-center">
      <div
        role="dialog"
        aria-labelledby="share-modal-title"
        className="max-h-[85vh] w-full max-w-md overflow-y-auto rounded-2xl border border-white/12 light:border-black/10 bg-[#111] light:bg-white p-5 shadow-[0_24px_80px_rgba(0,0,0,0.7)]"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p id="share-modal-title" className="font-display text-lg text-white light:text-zinc-900">
              Gửi riêng cho học viên
            </p>
            <p className="mt-0.5 truncate text-xs text-zinc-500">{contentTitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-full p-1 text-zinc-500 hover:bg-white/10 light:hover:bg-black/10 hover:text-white light:hover:text-zinc-900"
            aria-label="Đóng"
          >
            ✕
          </button>
        </div>

        <p className="mt-3 text-xs text-zinc-500">
          Chỉ học viên đang có gói PT active với bạn mới có thể nhận. Sau khi gửi, học viên vẫn xem được nội dung
          này ngay cả khi gói của họ hết hạn sau đó.
        </p>

        <div className="mt-4 space-y-2">
          {loading ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-12 animate-pulse rounded-lg bg-white/5 light:bg-black/5" />
              ))}
            </div>
          ) : students.length === 0 ? (
            <p className="rounded-lg border border-white/8 light:border-black/10 bg-white/[0.02] light:bg-black/5 px-3 py-4 text-center text-sm text-zinc-500">
              Bạn chưa có học viên nào đang học (gói PT active).
            </p>
          ) : (
            students.map((s) => {
              const shared = sharedIds.has(s.user_id);
              const busy = busyId === s.user_id;
              return (
                <div
                  key={s.user_id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-white/8 light:border-black/10 bg-[#181818] light:bg-zinc-50 px-3 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-white light:text-zinc-900">{s.name}</p>
                    <p className="truncate text-xs text-zinc-500">{s.email}</p>
                  </div>
                  {shared ? (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleUnshare(s.user_id)}
                      className="shrink-0 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300 hover:bg-[#da1f27]/15 hover:text-[#ff8a90] disabled:opacity-50"
                    >
                      {busy ? "…" : "Đã gửi · Thu hồi"}
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleShare(s.user_id)}
                      className="shrink-0 rounded-full bg-[#da1f27] px-3 py-1 text-xs font-semibold text-white hover:bg-[#e8353d] disabled:opacity-50"
                    >
                      {busy ? "…" : "Gửi"}
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
