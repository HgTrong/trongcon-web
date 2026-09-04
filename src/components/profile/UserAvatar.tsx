import type { User } from "@/lib/auth-types";
import { userInitials } from "@/lib/user-utils";

type Props = {
  user: Pick<User, "name" | "first_name" | "email" | "profile_picture">;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
};

const sizeClass = {
  sm: "h-7 w-7 text-[10px] rounded-full",
  md: "h-12 w-12 text-sm rounded-xl",
  lg: "h-20 w-20 text-3xl rounded-2xl",
  xl: "h-24 w-24 text-3xl rounded-2xl",
};

export default function UserAvatar({ user, size = "md", className = "" }: Props) {
  const box = `${sizeClass[size]} ${className}`.trim();
  const picture = user.profile_picture?.trim();

  if (picture) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={picture}
        alt=""
        className={`${box} shrink-0 object-cover bg-[#1a1a1a] light:bg-white`}
      />
    );
  }

  return (
    <div
      className={`${box} flex shrink-0 items-center justify-center bg-gradient-to-br from-[#da1f27] to-[#8b1218] font-display text-white shadow-[0_8px_32px_rgba(218,31,39,0.25)]`}
      aria-hidden
    >
      {userInitials(user)}
    </div>
  );
}
