"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthProvider";
import { isPTUser } from "@/lib/user-utils";

const cls =
  "inline-flex rounded-md border border-white/20 bg-black/25 px-6 py-3 text-sm font-semibold text-zinc-100 backdrop-blur-sm transition hover:border-[#da1f27]/45 hover:text-white";

/** Secondary hero action that depends on who is looking at the toolkit. */
export default function HubAuthCta() {
  const { user, loading } = useAuth();
  if (loading) return null;

  if (!user) {
    return (
      <Link href="/signup" className={cls}>
        Tạo tài khoản miễn phí
      </Link>
    );
  }

  return isPTUser(user) ? (
    <Link href="/pt" className={cls}>
      Mở Studio PT
    </Link>
  ) : (
    <Link href="/member" className={cls}>
      Không gian tập luyện của tôi
    </Link>
  );
}
