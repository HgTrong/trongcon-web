"use client";

import BodyMapBoard from "@/components/body-map/BodyMapBoard";
import MemberPageShell from "@/components/member/MemberPageShell";

export default function BodyMapPage() {
  return (
    <MemberPageShell
      wide
      requireAuth={false}
      title="BẢN ĐỒ CƠ"
      subtitle="Chọn nhóm cơ trên sơ đồ hoặc danh sách để tìm bài tập phù hợp."
    >
      <BodyMapBoard />
    </MemberPageShell>
  );
}
