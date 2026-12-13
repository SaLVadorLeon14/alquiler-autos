import { Suspense } from "react";
import { SignUpForm } from "@/components/sign-up-form";

export default function SignUpPage() {
  return (
    <Suspense
      fallback={
        <div className="h-[420px] animate-pulse rounded-3xl border border-[#E5E5EA] bg-white" />
      }
    >
      <SignUpForm />
    </Suspense>
  );
}
