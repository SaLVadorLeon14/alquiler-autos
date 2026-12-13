"use client";

import Image from "next/image";
import Link from "next/link";
import { CarFront, Heart, MapPin, Settings2, Users } from "lucide-react";
import type { Auto } from "@/lib/types";
import { formatSoles } from "@/lib/lima";
import { useFavoritos } from "@/hooks/use-favoritos";
import { cn } from "@/lib/utils";

interface AutoCardProps {
  auto: Auto;
  preload?: boolean;
}

export function AutoCard({ auto, preload = false }: AutoCardProps) {
  const { esFavorito, toggleFavorito, hidratado } = useFavoritos();
  const favorito = hidratado && esFavorito(auto.id);
  const portada = Array.isArray(auto.fotos) && auto.fotos.length > 0 ? auto.fotos[0] : null;
  const esSupabaseImg = portada ? portada.includes(".supabase.co/") : false;

  const handleToggleFavorito = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorito(auto.id);
  };

  return (
    <Link
      href={`/autos/${auto.id}`}
      className="group flex flex-col overflow-hidden rounded-3xl border border-black/[0.06] bg-white shadow-[0_2px_12px_rgba(0,0,0,0.03)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_34px_rgba(0,0,0,0.08)]"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F2F2F7]">
        {portada ? (
          esSupabaseImg ? (
            <Image
              src={portada}
              alt={`${auto.marca} ${auto.modelo} ${auto.anio}`}
              fill
              preload={preload}
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={portada}
              alt={`${auto.marca} ${auto.modelo} ${auto.anio}`}
              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />
          )
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-[#AEAEB2]">
            <CarFront className="h-10 w-10 stroke-[1.5]" />
            <span className="text-xs font-medium">Sin foto</span>
          </div>
        )}

        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-3.5">
          <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-xs font-medium text-[#1D1D1F] shadow-sm backdrop-blur-md">
            <MapPin className="h-3 w-3 text-[#0071E3]" />
            {auto.distrito}
          </span>

          <button
            type="button"
            onClick={handleToggleFavorito}
            aria-label={
              favorito ? "Quitar de favoritos" : "Guardar en favoritos"
            }
            aria-pressed={favorito}
            className={cn(
              "pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow-sm backdrop-blur-md transition active:scale-90",
              favorito
                ? "text-red-500 hover:bg-white"
                : "text-[#1D1D1F] hover:bg-white hover:text-red-500",
            )}
          >
            <Heart className={cn("h-4 w-4", favorito && "fill-current")} />
          </button>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="truncate text-lg font-semibold tracking-tight text-[#1D1D1F]">
              {auto.marca} {auto.modelo}
            </h2>
            <span className="shrink-0 text-sm font-medium text-[#6E6E73]">
              {auto.anio}
            </span>
          </div>

          {(auto.transmision || auto.asientos) && (
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#6E6E73]">
              {auto.transmision && (
                <span className="inline-flex items-center gap-1">
                  <Settings2 className="h-3.5 w-3.5 text-[#8E8E93]" />
                  {auto.transmision}
                </span>
              )}
              {auto.asientos && (
                <span className="inline-flex items-center gap-1">
                  <Users className="h-3.5 w-3.5 text-[#8E8E93]" />
                  {auto.asientos} asientos
                </span>
              )}
            </div>
          )}
        </div>

        <div className="mt-4 flex items-end justify-between border-t border-[#F2F2F7] pt-3.5">
          <div>
            <span className="text-xl font-semibold tracking-tight text-[#1D1D1F]">
              {formatSoles(auto.precio_dia)}
            </span>
            <span className="ml-1 text-xs text-[#6E6E73]">/ día</span>
          </div>

          <span className="text-xs font-medium text-[#0071E3] transition-transform group-hover:translate-x-0.5">
            Ver detalle →
          </span>
        </div>
      </div>
    </Link>
  );
}
