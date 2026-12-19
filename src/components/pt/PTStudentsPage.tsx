"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useToast } from "@/context/ToastProvider";
import {
  fetchMyTodayActivity,
  fetchSoldPTPackages,
  markStudentsSeen,
  type MyTodayActivity,
  type UserPTPackage,
} from "@/lib/gym-commerce-api";
import SendContentPanel from "@/components/packages/SendContentPanel";
import { Chip, EmptyNote, LoadingRows, StatCard, initialsOf } from "@/components/pt/studio-ui";

type StatusTab = "active" | "expired";
type Filter = "all" | "unread" | "pending" | "low";

type Student = {
  key: string;
  userId?: number;
  name: string;
  email?: string;
  packages: UserPTPackage[];
  unread: number;
  pending: number;
  used: number;
  total: number;
  left: number;
  lastMessage?: string;
  lastAt?: string;
};

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "Tất cả" },
  { value: "unread", label: "Có tin nhắn mới" },
  { value: "pending", label: "Chờ xử lý" },
  { value: "low", label: "Sắp hết buổi" },
];

function packagesLeft(p: UserPTPackage) {
  return p.session_left ?? p.session_total - p.session_used;
}

function groupByStudent(rows: UserPTPackage[]): Student[] {
  const map = new Map<string, Student>();
  for (const p of rows) {
    const key = p.user_id != null ? `u-${p.user_id}` : `p-${p.id}`;
    const s =
      map.get(key) ??
      ({
        key,
        userId: p.user_id,
        name: p.student_name || p.student_email || `Học viên #${p.user_id ?? p.id}`,
        email: p.student_email,
        packages: [],
        unread: 0,
        pending: 0,
        used: 0,
        total: 0,
        left: 0,
      } as Student);
    s.packages.push(p);
    s.unread += Number(p.unread_count || 0);
    s.pending += Number(p.pending_offers || 0);
    s.used += p.session_used;
    s.total += p.session_total;
    s.left += packagesLeft(p);
    if (p.last_message_at && (!s.lastAt || p.last_message_at > s.lastAt)) {
      s.lastAt = p.last_message_at;
      s.lastMessage = p.last_message;
    } else if (!s.lastMessage && p.last_message) {
      s.lastMessage = p.last_message;
    }
    map.set(key, s);
  }
  return [...map.values()].sort(
    (a, b) => b.unread - a.unread || b.pending - a.pending || (b.lastAt ?? "").localeCompare(a.lastAt ?? ""),
  );
}

function fmtDate(value?: string) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });
}

function SendContentModal({ student, onClose }: { student: Student; onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-4 backdrop-blur-sm sm:items-center"
      onClick={onClose}
    >
      <div
        className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-white/10 light:border-black/10 bg-[#111] light:bg-white p-2"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md px-3 py-1.5 text-xs text-zinc-400 hover:text-white light:hover:text-zinc-900"
          >
            Đóng ✕
          </button>
        </div>
        <div className="-mt-6 px-1 pb-1">
          <SendContentPanel studentUserId={student.userId!} studentName={student.name} />
        </div>
      </div>
    </div>
  );
}

function StudentCard({
  student,
  active,
  onSend,
}: {
  student: Student;
  active: boolean;
  onSend: () => void;
}) {
  const primary = student.packages.find((p) => Number(p.unread_count || 0) > 0) ?? student.packages[0];
  const pct = student.total ? Math.min(100, (student.used / student.total) * 100) : 0;

  return (
    <div
      className={`rounded-xl border px-4 py-4 transition ${
        student.unread > 0
          ? "border-[#da1f27]/40 bg-[#da1f27]/[0.06]"
          : "border-white/8 light:border-black/10 bg-[#141414] light:bg-white"
      }`}
    >
      <div className="flex items-start gap-3">
        <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#da1f27]/20 text-xs font-semibold text-[#ff8a90]">
          {initialsOf(student.name)}
          {student.unread > 0 ? (
            <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#da1f27] px-1 text-[10px] font-bold text-white">
              {student.unread > 99 ? "99+" : student.unread}
            </span>
          ) : null}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate font-semibold text-white light:text-zinc-900">{student.name}</p>
            {student.pending > 0 ? (
              <span className="rounded-full bg-white/10 light:bg-black/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-zinc-300 light:text-zinc-600">
                {student.pending} chờ xử lý
              </span>
            ) : null}
            {active && student.left <= 2 ? (
              <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-300">
                {student.left <= 0 ? "Hết buổi" : `Còn ${student.left} buổi`}
              </span>
            ) : null}
          </div>
          {student.email && student.email !== student.name ? (
            <p className="truncate text-xs text-zinc-500">{student.email}</p>
          ) : null}

          <ul className="mt-2 space-y-1">
            {student.packages.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center gap-x-2 text-xs text-zinc-400 light:text-zinc-600">
                <Link href={`/packages/${p.id}`} className="font-medium text-zinc-200 light:text-zinc-800 hover:text-[#ff8a90]">
                  {p.package_title || "Gói PT"}
                </Link>
                <span>
                  · {p.session_used}/{p.session_total} buổi
                </span>
                <span className="text-zinc-600 light:text-zinc-500">· HSD {fmtDate(p.expires_at)}</span>
              </li>
            ))}
          </ul>

          <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/10 light:bg-black/10">
            <div className="h-full rounded-full bg-[#da1f27]" style={{ width: `${pct}%` }} />
          </div>

          <p
            className={`mt-2 truncate text-xs ${
              student.unread > 0 ? "font-medium text-zinc-200 light:text-zinc-900" : "text-zinc-500"
            }`}
          >
            {student.lastMessage || "Chưa có tin nhắn"}
          </p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-2 pl-14">
        <Link
          href={`/packages/${primary.id}#chat`}
          className="rounded-md bg-[#da1f27] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#e8353d]"
        >
          {student.unread > 0 ? "Trả lời" : "Mở chat"}
        </Link>
        <Link
          href={`/packages/${primary.id}`}
          className="rounded-md border border-white/12 light:border-black/10 px-3 py-1.5 text-xs font-semibold text-zinc-300 light:text-zinc-600 hover:border-[#da1f27]/40"
        >
          Buổi tập & lịch
        </Link>
        {active && student.userId != null ? (
          <button
            type="button"
            onClick={onSend}
            className="rounded-md border border-white/12 light:border-black/10 px-3 py-1.5 text-xs font-semibold text-zinc-300 light:text-zinc-600 hover:border-[#da1f27]/40"
          >
            Gửi nội dung riêng
          </button>
        ) : null}
      </div>
    </div>
  );
}

export default function PTStudentsPage() {
  const toast = useToast();
  const search = useSearchParams();
  const initialFilter = (FILTERS.find((f) => f.value === search.get("filter"))?.value ?? "all") as Filter;

  const [tab, setTab] = useState<StatusTab>("active");
  const [filter, setFilter] = useState<Filter>(initialFilter);
  const [query, setQuery] = useState("");
  const [rows, setRows] = useState<UserPTPackage[]>([]);
  const [today, setToday] = useState<MyTodayActivity | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [markingSeen, setMarkingSeen] = useState(false);
  const [sendTo, setSendTo] = useState<Student | null>(null);

  const load = useCallback((status: StatusTab, silent = false) => {
    if (!silent) setLoading(true);
    return fetchSoldPTPackages({ status, limit: 100 })
      .then((res) => {
        setRows(res.data || []);
        setError(null);
      })
      .catch((err) => {
        if (!silent) setError(err instanceof Error ? err.message : "Không tải được danh sách học viên");
      })
      .finally(() => {
        if (!silent) setLoading(false);
      });
  }, []);

  useEffect(() => {
    void load(tab);
  }, [tab, load]);

  useEffect(() => {
    fetchMyTodayActivity()
      .then(setToday)
      .catch(() => setToday(null));
  }, []);

  useEffect(() => {
    if (tab !== "active") return;
    const t = window.setInterval(() => void load("active", true), 12000);
    return () => window.clearInterval(t);
  }, [tab, load]);

  const dismissUnseen = useCallback(async () => {
    setMarkingSeen(true);
    try {
      await markStudentsSeen();
      setToday((prev) => (prev ? { ...prev, unseen_count: 0, unseen_packages: [] } : prev));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Không cập nhật được");
    } finally {
      setMarkingSeen(false);
    }
  }, [toast]);

  const students = useMemo(() => groupByStudent(rows), [rows]);

  const stats = useMemo(
    () => ({
      students: students.length,
      unread: students.reduce((s, x) => s + x.unread, 0),
      pending: students.reduce((s, x) => s + x.pending, 0),
      taught: students.reduce((s, x) => s + x.used, 0),
    }),
    [students],
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return students.filter((s) => {
      if (q && !s.name.toLowerCase().includes(q) && !(s.email ?? "").toLowerCase().includes(q)) return false;
      if (filter === "unread") return s.unread > 0;
      if (filter === "pending") return s.pending > 0;
      if (filter === "low") return s.left <= 2;
      return true;
    });
  }, [students, filter, query]);

  const active = tab === "active";

  return (
    <div className="space-y-6">
      {today && today.unseen_count > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 px-5 py-4">
          <div>
            <p className="font-semibold text-amber-200">{today.unseen_count} học viên mới đăng ký</p>
            <p className="mt-0.5 text-xs text-amber-200/70">
              {today.unseen_packages
                .slice(0, 3)
                .map((p) => `${p.student_name} (${p.package_title})`)
                .join(", ")}
              {today.unseen_count > 3 ? ` và ${today.unseen_count - 3} người khác` : ""}
            </p>
          </div>
          <button
            type="button"
            disabled={markingSeen}
            onClick={dismissUnseen}
            className="shrink-0 rounded-md border border-amber-500/40 px-3 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/15 disabled:opacity-50"
          >
            {markingSeen ? "…" : "Đã xem"}
          </button>
        </div>
      ) : null}

      <div className="flex gap-1 border-b border-white/8 light:border-black/10">
        {(
          [
            { value: "active", label: "Đang học" },
            { value: "expired", label: "Đã kết thúc" },
          ] as const
        ).map((t) => (
          <button
            key={t.value}
            type="button"
            onClick={() => {
              setTab(t.value);
              if (t.value === "expired") setFilter("all");
            }}
            className={`-mb-px border-b-2 px-4 py-2 text-sm font-semibold transition ${
              tab === t.value
                ? "border-[#da1f27] text-white light:text-zinc-900"
                : "border-transparent text-zinc-500 hover:text-zinc-200 light:hover:text-zinc-800"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {active ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Học viên" value={stats.students} hint="đang có gói hiệu lực" />
          <StatCard label="Tin chưa đọc" value={stats.unread} highlight={stats.unread > 0} />
          <StatCard label="Đề xuất chờ xử lý" value={stats.pending} />
          <StatCard label="Buổi đã dạy" value={stats.taught} hint="trên các gói đang chạy" />
        </div>
      ) : null}

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {FILTERS.filter((f) => active || f.value === "all").map((f) => (
            <Chip key={f.value} value={f.value} active={filter === f.value} onSelect={setFilter}>
              {f.label}
            </Chip>
          ))}
        </div>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Tìm tên hoặc email…"
          className="w-full rounded-md border border-white/12 light:border-black/10 bg-[#141414] light:bg-white px-3 py-2 text-sm text-white light:text-zinc-900 placeholder:text-zinc-600 lg:w-64"
        />
      </div>

      {error ? (
        <p className="rounded-xl border border-[#da1f27]/30 bg-[#da1f27]/10 px-4 py-3 text-sm text-[#ff8a90]">{error}</p>
      ) : null}

      {loading ? (
        <LoadingRows count={4} />
      ) : students.length === 0 ? (
        <EmptyNote>
          {active ? (
            <>
              Chưa có học viên nào. Học viên xuất hiện ở đây khi mua{" "}
              <Link href="/pt/packages" className="text-[#ff8a90] hover:underline">
                gói tập 1-1
              </Link>{" "}
              của bạn.
            </>
          ) : (
            "Chưa có gói nào kết thúc."
          )}
        </EmptyNote>
      ) : visible.length === 0 ? (
        <EmptyNote>Không có học viên khớp bộ lọc.</EmptyNote>
      ) : (
        <div className="grid gap-3">
          {visible.map((s) => (
            <StudentCard key={s.key} student={s} active={active} onSend={() => setSendTo(s)} />
          ))}
        </div>
      )}

      {sendTo ? <SendContentModal student={sendTo} onClose={() => setSendTo(null)} /> : null}
    </div>
  );
}
