"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import DiscoverAccordion from "@/components/discover/DiscoverAccordion";
import DiscoverShell from "@/components/discover/DiscoverShell";
import { fetchFaqs, type FAQ } from "@/lib/faq-api";

const FALLBACK: FAQ[] = [
  {
    id: 1,
    question: "TrongCon có phải chỉ là phòng gym không?",
    answer:
      "TrongCon là phòng tập kết hợp công cụ số trên web: lookup bài tập, giáo án, dinh dưỡng và Coach AI sau khi bạn tạo tài khoản.",
    sort_order: 1,
    is_active: true,
  },
  {
    id: 2,
    question: "Premium 7 ngày miễn phí là gì?",
    answer:
      "Đây là dùng thử công cụ số Premium (ghi set, AI coach, nhật ký ăn…) — không phải thẻ hội viên sàn tập. Mỗi tài khoản chỉ nhận một lần.",
    sort_order: 2,
    is_active: true,
  },
  {
    id: 3,
    question: "Làm sao tìm chi nhánh gần tôi?",
    answer:
      "Vào menu Phòng tập → Tìm phòng tập, hoặc mở /tim-phong-tap để xem bản đồ chi nhánh OpenStreetMap và chọn CLB gần bạn.",
    sort_order: 3,
    is_active: true,
  },
  {
    id: 4,
    question: "Có cần cài ứng dụng điện thoại không?",
    answer:
      "Không. Mọi công cụ hội viên chạy trên web TrongCon — mở trình duyệt trên điện thoại hoặc máy tính là dùng được.",
    sort_order: 4,
    is_active: true,
  },
];

export default function FaqDiscoverPage() {
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    fetchFaqs(40)
      .then((res) => {
        const list = (res.data || []).filter((f) => f.is_active);
        setFaqs(list.length > 0 ? list : FALLBACK);
      })
      .catch(() => setFaqs(FALLBACK))
      .finally(() => setLoaded(true));
  }, []);

  const items = (faqs.length ? faqs : FALLBACK).map((f) => ({
    id: String(f.id),
    title: f.question,
    body: <p className="whitespace-pre-wrap">{f.answer}</p>,
  }));

  return (
    <DiscoverShell
      title="TÌM CÂU TRẢ LỜI"
      subtitle="Câu hỏi thường gặp về hội viên, phòng tập và công cụ số TrongCon. Quản trị có thể cập nhật FAQ trong admin."
    >
      {!loaded ? (
        <div className="h-64 animate-pulse rounded-2xl bg-white/5 light:bg-black/5" />
      ) : (
        <DiscoverAccordion items={items} defaultOpen={items[0]?.id} />
      )}

      <div className="mt-10 flex flex-wrap gap-3">
        <Link
          href="/#contact"
          className="rounded-md bg-[#da1f27] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#e8353d]"
        >
          Liên hệ hỗ trợ
        </Link>
        <Link
          href="/chuan-bi"
          className="rounded-md border border-white/15 px-5 py-2.5 text-sm font-semibold text-zinc-200 light:text-zinc-600"
        >
          Checklist lần đầu →
        </Link>
      </div>
    </DiscoverShell>
  );
}
