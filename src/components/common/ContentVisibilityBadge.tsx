/**
 * Public catalog items return is_public=true. A privately-shared item only
 * ever reaches the viewer via ContentShare (see backend), so is_public=false
 * here always means "your PT sent this to you" — no extra API field needed.
 */
export default function ContentVisibilityBadge({ isPublic }: { isPublic: boolean }) {
  if (isPublic) {
    return (
      <span className="rounded-full bg-white/8 light:bg-black/8 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-zinc-400 light:text-zinc-600">
        Công khai
      </span>
    );
  }
  return (
    <span className="rounded-full bg-[#da1f27]/15 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-[#ff8a90]">
      PT gửi riêng cho bạn
    </span>
  );
}
