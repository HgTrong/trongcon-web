import { Suspense } from "react";
import LoginForm from "@/components/auth/LoginForm";

export const metadata = {
  title: "Sign in",
};

function LoginFallback() {
  return (
    <div className="mx-auto max-w-md px-4 py-20 text-center text-sm text-zinc-500">
      Loading…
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
