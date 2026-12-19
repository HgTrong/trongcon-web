"use client";

import Link from "next/link";

export const CONTENT_TYPE_LABEL: Record<string, string> = {
  article: "Bài viết",
  workout: "Buổi tập",
  routine: "Giáo án",
  meal_plan: "Thực đơn",
};

export function initialsOf(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

export function PublishToggle({
  published,
  busy,
  onToggle,
}: {
  published: boolean;
  busy: boolean;
  onToggle: (next: boolean) => void;
}) {
  return (
    <button
      type="button"
      disabled={busy}
      onClick={() => onToggle(!published)}
      className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition disabled:opacity-50 ${
        published
          ? "bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25"
          : "bg-white/5 light:bg-black/5 text-zinc-400 light:text-zinc-600 hover:bg-white/10 light:hover:bg-black/10"
      }`}
    >
      {busy ? "…" : published ? "Đã đăng" : "Đăng công khai"}
    </button>
  );
}

export function StudioRow({
  title,
  meta,
  badge,
  editHref,
  viewHref,
  imageUrl,
  published,
  busy,
  onToggle,
  onDelete,
  onEdit,
  onSharePrivate,
}: {
  title: string;
  meta: string;
  badge?: string;
  editHref?: string;
  viewHref?: string;
  imageUrl?: string | null;
  published: boolean;
  busy: boolean;
  onToggle: (next: boolean) => void;
  onDelete?: () => void;
  onEdit?: () => void;
  onSharePrivate?: () => void;
}) {
  const thumb = imageUrl ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={imageUrl} alt="" className="h-full w-full object-cover" />
  ) : (
    <span className="flex h-full w-full items-center justify-center text-[10px] uppercase tracking-wide text-zinc-700">
      {badge || "Chưa có ảnh"}
    </span>
  );
  const action = "text-[11px] font-semibold uppercase tracking-wide disabled:opacity-50";

  return (
    <div className="flex items-center gap-3 overflow-hidden rounded-xl border border-white/8 light:border-black/10 bg-[#141414] light:bg-white">
      {editHref ? (
        <Link href={editHref} className="relative h-[4.5rem] w-24 shrink-0 self-stretch bg-[#0c0c0c] light:bg-zinc-100 sm:w-28">
          {thumb}
        </Link>
      ) : (
        <div className="relative h-[4.5rem] w-24 shrink-0 self-stretch bg-[#0c0c0c] light:bg-zinc-100 sm:w-28">{thumb}</div>
      )}
      <div className="min-w-0 flex-1 py-3 pr-1">
        <div className="flex min-w-0 items-center gap-2">
          {badge ? (
            <span className="shrink-0 rounded bg-white/6 light:bg-black/5 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-zinc-400 light:text-zinc-600">
              {badge}
            </span>
          ) : null}
          {editHref ? (
            <Link href={editHref} className="truncate font-semibold text-white light:text-zinc-900 hover:text-[#ff8a90]">
              {title}
            </Link>
          ) : (
            <p className="truncate font-semibold text-white light:text-zinc-900">{title}</p>
          )}
        </div>
        <p className="mt-0.5 truncate text-xs text-zinc-600 light:text-zinc-500">{meta}</p>
        <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
          {onEdit ? (
            <button type="button" disabled={busy} onClick={onEdit} className={`${action} text-[#ff8a90] hover:text-white`}>
              Sửa
            </button>
          ) : editHref ? (
            <Link href={editHref} className={`${action} text-[#ff8a90] hover:text-white`}>
              Sửa
            </Link>
          ) : null}
          {viewHref ? (
            <Link href={viewHref} className={`${action} text-zinc-500 hover:text-white light:hover:text-zinc-900`}>
              Xem công khai
            </Link>
          ) : null}
          {onSharePrivate ? (
            <button type="button" disabled={busy} onClick={onSharePrivate} className={`${action} text-[#ff8a90] hover:text-white`}>
              Gửi học viên
            </button>
          ) : null}
          {onDelete ? (
            <button
              type="button"
              disabled={busy}
              onClick={onDelete}
              className={`${action} text-zinc-600 light:text-zinc-500 hover:text-[#ff8a90]`}
            >
              Xóa
            </button>
          ) : null}
        </div>
      </div>
      <div className="shrink-0 pr-4">
        <PublishToggle published={published} busy={busy} onToggle={onToggle} />
      </div>
    </div>
  );
}

export function Section({
  title,
  subtitle,
  action,
  children,
}: {
  title: string;
  subtitle?: string;
  action?: { href: string; label: string };
  children: React.ReactNode;
}) {
  return (
    <section className="mt-10 first:mt-0">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl text-white light:text-zinc-900">{title}</h2>
          {subtitle ? <p className="text-sm text-zinc-500">{subtitle}</p> : null}
        </div>
        {action ? (
          <Link
            href={action.href}
            className="shrink-0 rounded-md border border-white/12 light:border-black/10 px-3 py-2 text-xs font-semibold text-zinc-300 light:text-zinc-600 hover:border-[#da1f27]/40 hover:text-white light:hover:text-zinc-900"
          >
            {action.label}
          </Link>
        ) : null}
      </div>
      <div className="mt-4 grid gap-2">{children}</div>
    </section>
  );
}

export function StatCard({
  label,
  value,
  hint,
  href,
  highlight,
}: {
  label: string;
  value: React.ReactNode;
  hint?: string;
  href?: string;
  highlight?: boolean;
}) {
  const body = (
    <>
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-500">{label}</p>
      <p className="mt-1 font-display text-3xl tabular-nums text-white light:text-zinc-900">{value}</p>
      {hint ? <p className="mt-0.5 text-xs text-zinc-500">{hint}</p> : null}
    </>
  );
  const cls = `block rounded-xl border px-5 py-4 transition ${
    highlight
      ? "border-[#da1f27]/40 bg-[#da1f27]/[0.07]"
      : "border-white/8 light:border-black/10 bg-[#141414] light:bg-white"
  } ${href ? "hover:border-[#da1f27]/50" : ""}`;
  return href ? (
    <Link href={href} className={cls}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}

export function Chip<T extends string>({
  value,
  active,
  onSelect,
  children,
}: {
  value: T;
  active: boolean;
  onSelect: (v: T) => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(value)}
      className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
        active
          ? "bg-[#da1f27] text-white"
          : "border border-white/12 light:border-black/10 text-zinc-400 light:text-zinc-600 hover:border-[#da1f27]/40 hover:text-white light:hover:text-zinc-900"
      }`}
    >
      {children}
    </button>
  );
}

export function EmptyNote({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-xl border border-dashed border-white/10 light:border-black/10 px-4 py-6 text-center text-sm text-zinc-500">
      {children}
    </p>
  );
}

export function LoadingRows({ count = 4 }: { count?: number }) {
  return (
    <div className="grid gap-2">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="h-16 animate-pulse rounded-xl bg-white/5 light:bg-black/5" />
      ))}
    </div>
  );
}
