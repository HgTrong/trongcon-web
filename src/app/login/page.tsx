import { Suspense } from "react";
import LoginForm from "@/components/auth/LoginForm";

export const metadata = {
  title: "Đăng nhập",
};

function LoginFallback() {
  return (
    <div className="mx-auto max-w-md px-4 py-20 text-center text-sm text-zinc-500">
      Đang tải…
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginFallback />}>
      <LoginForm />
    </Suspense>
  );
}
