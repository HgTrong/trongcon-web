"use client";

import UserAvatar from "@/components/profile/UserAvatar";
import { useAuth } from "@/context/AuthProvider";
import type { ArticleListItem } from "@/lib/articles-api";

type Props = {
  article: Pick<ArticleListItem, "user_id" | "user_email" | "author_name" | "author_profile_picture">;
  size?: "sm" | "md";
  className?: string;
};

export default function ArticleAuthorAvatar({ article, size = "sm", className }: Props) {
  const { user } = useAuth();
  const picture =
    article.author_profile_picture?.trim() ||
    (user?.id === article.user_id ? user.profile_picture?.trim() : "") ||
    "";

  return (
    <UserAvatar
      user={{
        name: article.author_name ?? "",
        first_name: "",
        email: article.user_email ?? "",
        profile_picture: picture,
      }}
      size={size}
      className={className}
    />
  );
}
