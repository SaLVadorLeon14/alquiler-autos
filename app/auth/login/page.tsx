import { Suspense } from "react";
import { LoginForm } from "@/components/login-form";

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="h-96 animate-pulse rounded-3xl border border-[#E5E5EA] bg-white" />
      }
    >
      <LoginForm />
    </Suspense>
  );
}
