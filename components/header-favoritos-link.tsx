"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { useFavoritos } from "@/hooks/use-favoritos";

export function HeaderFavoritosLink() {
  const { favoritos, hidratado } = useFavoritos();
  const count = hidratado ? favoritos.length : 0;

  return (
    <Link
      href="/?favoritos=1"
      className="relative inline-flex h-9 items-center gap-1.5 rounded-full px-2 text-sm sm:px-3 font-medium text-[#1D1D1F] transition hover:bg-black/5"
      title="Ver autos favoritos"
    >
      <Heart className="h-4 w-4 text-[#6E6E73]" />
      <span className="hidden md:inline">Favoritos</span>
      {count > 0 && (
        <span className="inline-flex min-w-[18px] items-center justify-center rounded-full bg-[#0071E3] px-1.5 py-0.5 text-[11px] font-semibold leading-none text-white">
          {count}
        </span>
      )}
    </Link>
  );
}
