import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { UserMenu } from "./user-menu";

export async function AuthButton() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const user = data?.claims;

  if (user && typeof user.email === "string") {
    return <UserMenu email={user.email} />;
  }

  return (
    <div className="flex items-center gap-1 sm:gap-2">
      <Link
        href="/auth/login"
        className="inline-flex h-9 items-center justify-center whitespace-nowrap rounded-full px-2 text-[13px] sm:px-3.5 sm:text-sm font-medium text-[#1D1D1F] transition hover:bg-black/5"
      >
        Iniciar sesión
      </Link>
      <Link
        href="/auth/sign-up"
        className="inline-flex h-9 items-center justify-center whitespace-nowrap rounded-full bg-[#0071E3] px-2.5 text-[13px] sm:px-4 sm:text-sm font-medium text-white shadow-sm transition hover:bg-[#0077ED]"
      >
        Registrarse
      </Link>
    </div>
  );
}
