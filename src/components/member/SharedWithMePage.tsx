"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import MemberPageShell from "@/components/member/MemberPageShell";
import { listSharedWithMe, type SharedItem } from "@/lib/content-share-api";

const TYPE_LABEL: Record<SharedItem["content_type"], string> = {
  workout: "Buổi tập",
  routine: "Giáo án",
  meal_plan: "Thực đơn",
};

const TYPE_HREF: Record<SharedItem["content_type"], (id: number) => string> = {
  workout: (id) => `/workouts/${id}`,
  routine: (id) => `/routines/${id}`,
  meal_plan: (id) => `/meal-plans/${id}`,
};

export default function SharedWithMePage() {
  const [items, setItems] = useState<SharedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listSharedWithMe()
      .then((res) => setItems(res.data || []))
      .catch((err) => setError(err instanceof Error ? err.message : "Không tải được danh sách"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <MemberPageShell
      title="PT gửi cho bạn"
      subtitle="Buổi tập, giáo án và thực đơn mà HLV của bạn đã gửi riêng — không hiển thị trên catalog công khai."
    >
      {loading ? (
        <div className="grid gap-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 animate-pulse rounded-xl bg-white/5 light:bg-black/5" />
          ))}
        </div>
      ) : error ? (
        <p className="rounded-xl border border-[#da1f27]/30 bg-[#da1f27]/10 px-4 py-3 text-sm text-[#ff8a90]">{error}</p>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-white/10 light:border-black/10 bg-white/[0.02] light:bg-black/5 px-6 py-16 text-center">
          <p className="text-sm text-zinc-400 light:text-zinc-600">
            HLV của bạn chưa gửi tài liệu riêng nào. Khi PT chia sẻ buổi tập, giáo án hoặc thực đơn cho bạn, nó sẽ
            xuất hiện ở đây.
          </p>
        </div>
      ) : (
        <div className="grid gap-3">
          {items.map((item) => (
            <Link
              key={`${item.content_type}-${item.content_id}`}
              href={TYPE_HREF[item.content_type](item.content_id)}
              className="flex items-center gap-4 overflow-hidden rounded-xl border border-[#da1f27]/20 bg-[#111] light:bg-white px-4 py-3 transition hover:border-[#da1f27]/50"
            >
              {item.image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.image_url} alt="" className="h-14 w-20 shrink-0 rounded-lg object-cover" />
              ) : (
                <div className="flex h-14 w-20 shrink-0 items-center justify-center rounded-lg bg-white/5 light:bg-black/5 text-[10px] uppercase tracking-wide text-zinc-600">
                  {TYPE_LABEL[item.content_type]}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#da1f27]/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#ff8a90]">
                    {TYPE_LABEL[item.content_type]}
                  </span>
                </div>
                <p className="mt-1 truncate font-semibold text-white light:text-zinc-900">{item.title}</p>
                <p className="mt-0.5 truncate text-xs text-zinc-500">
                  Gửi bởi {item.shared_by_name} · {new Date(item.shared_at).toLocaleDateString("vi-VN")}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </MemberPageShell>
  );
}
