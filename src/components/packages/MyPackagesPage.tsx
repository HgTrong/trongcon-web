"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import RequireAuth from "@/components/auth/RequireAuth";
import {
  fetchMyPurchasedPTPackages,
  type UserPTPackage,
} from "@/lib/gym-commerce-api";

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

function PackagesBody() {
  const [rows, setRows] = useState<UserPTPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    function load() {
      fetchMyPurchasedPTPackages()
        .then((res) => {
          if (!cancelled) setRows(res.data || []);
        })
        .catch((e) => {
          if (!cancelled) setError(e instanceof Error ? e.message : "Không tải được gói PT");
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }
    load();
    const t = window.setInterval(load, 12000);
    return () => {
      cancelled = true;
      window.clearInterval(t);
    };
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#da1f27]">Huấn luyện 1-1</p>
      <h1 className="mt-2 font-display text-4xl tracking-wide text-white light:text-zinc-900">GÓI PT CỦA TÔI</h1>
      <p className="mt-3 max-w-2xl text-sm text-zinc-400 light:text-zinc-600">
        Chat với HLV, nhận đề xuất lịch, xác nhận buổi tập kèm ảnh bằng chứng.
      </p>

      {error ? <p className="mt-4 text-sm text-[#ff8a90]">{error}</p> : null}

      {loading ? (
        <div className="mt-10 space-y-3">
          {[1, 2].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-xl bg-white/5 light:bg-black/5" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <p className="mt-10 text-sm text-zinc-500">
          Chưa có gói nào. Xem{" "}
          <Link href="/trainers" className="text-[#ff8a90] hover:underline">
            hồ sơ HLV
          </Link>{" "}
          để mua buổi tập.
        </p>
      ) : (
        <ul className="mt-10 space-y-3">
          {rows.map((p) => {
            const unread = Number(p.unread_count || 0);
            const pending = Number(p.pending_offers || 0);
            return (
              <li key={p.id}>
                <Link
                  href={`/packages/${p.id}${unread > 0 ? "#chat" : ""}`}
                  className={`block rounded-xl border px-5 py-4 transition ${
                    unread > 0
                      ? "border-[#da1f27]/40 bg-[#da1f27]/[0.06] hover:border-[#da1f27]/60"
                      : "border-white/8 light:border-black/10 bg-[#141414] light:bg-white hover:border-[#da1f27]/40"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-white light:text-zinc-900">{p.package_title || "Gói PT"}</p>
                        {unread > 0 ? (
                          <span className="rounded-full bg-[#da1f27] px-2 py-0.5 text-[10px] font-semibold text-white">
                            {unread > 99 ? "99+" : unread} mới
                          </span>
                        ) : null}
                        {pending > 0 ? (
                          <span className="rounded-full bg-white/10 light:bg-black/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-zinc-300 light:text-zinc-600">
                            {pending} đề xuất
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-1 text-xs text-zinc-500">
                        với {p.trainer_name || "HLV"} · {pkgStatusLabel(p.status)}
                        {p.expires_at
                          ? ` · hết hạn ${new Date(p.expires_at).toLocaleDateString("vi-VN")}`
                          : ""}
                      </p>
                      {p.last_message ? (
                        <p className="mt-2 truncate text-sm text-zinc-400 light:text-zinc-600">
                          <span className={unread > 0 ? "font-medium text-zinc-200" : ""}>{p.last_message}</span>
                          {p.last_message_at ? (
                            <span className="ml-2 text-xs text-zinc-600 light:text-zinc-500">
                              {new Date(p.last_message_at).toLocaleString("vi-VN")}
                            </span>
                          ) : null}
                        </p>
                      ) : (
                        <p className="mt-2 text-sm text-zinc-600 light:text-zinc-500">Chưa có tin nhắn — mở để chat.</p>
                      )}
                    </div>
                    <p className="text-sm text-zinc-300 light:text-zinc-600">
                      <span className="font-semibold text-white light:text-zinc-900">
                        {p.session_used}/{p.session_total}
                      </span>{" "}
                      buổi
                    </p>
                  </div>
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10 light:bg-black/10">
                    <div
                      className="h-full rounded-full bg-[#da1f27]"
                      style={{
                        width: `${p.session_total ? Math.min(100, (p.session_used / p.session_total) * 100) : 0}%`,
                      }}
                    />
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default function MyPackagesPage() {
  return (
    <RequireAuth>
      <PackagesBody />
    </RequireAuth>
  );
}
