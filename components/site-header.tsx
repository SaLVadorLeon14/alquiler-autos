import Link from "next/link";
import { Suspense } from "react";
import { Car, Plus } from "lucide-react";
import { AuthButton } from "@/components/auth-button";
import { HeaderFavoritosLink } from "@/components/header-favoritos-link";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-black/[0.06] bg-white/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="flex items-center gap-2.5 transition-opacity hover:opacity-85"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0071E3] text-white shadow-sm">
              <Car className="h-5 w-5" />
            </span>
            <span className="text-lg font-semibold tracking-tight text-[#1D1D1F]">
              AutoXpress
            </span>
          </Link>
          <span className="hidden rounded-full bg-[#F2F2F7] px-2.5 py-0.5 text-xs font-medium text-[#6E6E73] sm:inline-flex">
            Lima
          </span>
        </div>

        <nav className="flex items-center gap-1.5 sm:gap-2">
          <HeaderFavoritosLink />

          <Link
            href="/publicar"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#E5E5EA] bg-white px-3.5 text-sm font-medium text-[#1D1D1F] shadow-sm transition hover:border-[#0071E3]/40 hover:text-[#0071E3]"
          >
            <Plus className="h-4 w-4 text-[#0071E3]" />
            <span className="hidden sm:inline">Publicar auto</span>
            <span className="sm:hidden">Publicar</span>
          </Link>

          <Suspense
            fallback={
              <div className="h-9 w-24 animate-pulse rounded-full bg-[#E5E5EA]/70" />
            }
          >
            <AuthButton />
          </Suspense>
        </nav>
      </div>
    </header>
  );
}
