"use client";

import Link from "next/link";
import type { Author } from "@/lib/catalog-types";
import { savePTAttribution } from "@/lib/pt-attribution";

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

type Props = {
  author?: Author | null;
  /** "dark" for use over dark hero, "light" for light backgrounds. */
  tone?: "dark" | "light";
  size?: "sm" | "md";
  contentType?: string;
  contentId?: number;
  contentTitle?: string;
};

/**
 * Author / posted-by badge. Links to the trainer profile when trainer_id > 0;
 * otherwise shows name/avatar without a link.
 */
export default function AuthorBadge({
  author,
  tone = "dark",
  size = "sm",
  contentType,
  contentId,
  contentTitle,
}: Props) {
  if (!author) return null;
  const dim = size === "md" ? "h-8 w-8" : "h-6 w-6";
  const nameCls =
    tone === "dark"
      ? "text-zinc-200 light:text-zinc-600 group-hover/author:text-white light:group-hover/author:text-zinc-900"
      : "text-zinc-700 group-hover/author:text-black";
  const title = `${author.display_name}${author.title ? " · " + author.title : ""}`;

  const avatar = author.avatar_url ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={author.avatar_url}
      alt={author.display_name}
      className={`${dim} shrink-0 rounded-full object-cover ring-1 ring-white/30 light:ring-black/10`}
      loading="lazy"
    />
  ) : (
    <span
      className={`${dim} flex shrink-0 items-center justify-center rounded-full bg-[#da1f27] text-[10px] font-bold text-white ring-1 ring-white/30 light:ring-black/10`}
    >
      {initials(author.display_name)}
    </span>
  );

  const inner = (
    <>
      {avatar}
      <span className={`truncate text-xs font-semibold ${nameCls}`}>{author.display_name}</span>
    </>
  );

  if (author.trainer_id > 0) {
    return (
      <Link
        href={`/trainers/${author.trainer_id}`}
        onClick={(e) => {
          e.stopPropagation();
          if (contentType && contentId) {
            savePTAttribution({
              trainer_profile_id: author.trainer_id,
              content_type: contentType,
              content_id: contentId,
              title: contentTitle,
            });
          }
        }}
        className="group/author inline-flex items-center gap-2"
        title={title}
      >
        {inner}
      </Link>
    );
  }

  return (
    <span className="inline-flex items-center gap-2" title={title}>
      {inner}
    </span>
  );
}
