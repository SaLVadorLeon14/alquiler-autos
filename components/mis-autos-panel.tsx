"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Calendar,
  CarFront,
  MapPin,
  Plus,
  Trash2,
} from "lucide-react";
import type { Auto, SolicitudConAuto } from "@/lib/types";
import {
  calcularDiasAlquiler,
  formatFechaCorta,
  formatSoles,
} from "@/lib/lima";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface MisAutosPanelProps {
  misAutos: Auto[];
  solicitudesRecibidas: SolicitudConAuto[];
  misSolicitudes: SolicitudConAuto[];
}

export function MisAutosPanel({
  misAutos: inicialAutos,
  solicitudesRecibidas,
  misSolicitudes,
}: MisAutosPanelProps) {
  const router = useRouter();
  const [tab, setTab] = useState<"autos" | "solicitudes">("autos");
  const [misAutos, setMisAutos] = useState<Auto[]>(inicialAutos);
  const [eliminandoId, setEliminandoId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const eliminarAuto = async (id: string) => {
    setError(null);
    setEliminandoId(id);
    try {
      const supabase = createClient();
      const { error: deleteError } = await supabase
        .from("autos")
        .delete()
        .eq("id", id);
      if (deleteError) throw deleteError;
      setMisAutos((prev) => prev.filter((a) => a.id !== id));
      router.refresh();
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo eliminar el auto. Verifica si tiene solicitudes asociadas.",
      );
    } finally {
      setEliminandoId(null);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-[#1D1D1F]">
            Mis autos y solicitudes
          </h1>
          <p className="mt-1 text-sm text-[#6E6E73]">
            Administra tus vehículos publicados y revisa tus solicitudes de
            alquiler.
          </p>
        </div>

        <Button
          asChild
          className="h-10 rounded-full bg-[#0071E3] px-5 text-white hover:bg-[#0077ED]"
        >
          <Link href="/publicar" className="inline-flex items-center gap-1.5">
            <Plus className="h-4 w-4" />
            <span>Publicar auto</span>
          </Link>
        </Button>
      </div>

      {/* Selector segmentado estilo Apple */}
      <div className="inline-flex rounded-2xl bg-[#E5E5EA]/70 p-1">
        <button
          type="button"
          onClick={() => setTab("autos")}
          className={cn(
            "rounded-xl px-4 py-2 text-sm font-medium transition",
            tab === "autos"
              ? "bg-white text-[#1D1D1F] shadow-sm"
              : "text-[#6E6E73] hover:text-[#1D1D1F]",
          )}
        >
          Mis autos ({misAutos.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("solicitudes")}
          className={cn(
            "rounded-xl px-4 py-2 text-sm font-medium transition",
            tab === "solicitudes"
              ? "bg-white text-[#1D1D1F] shadow-sm"
              : "text-[#6E6E73] hover:text-[#1D1D1F]",
          )}
        >
          Mis solicitudes ({misSolicitudes.length})
        </button>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {tab === "autos" ? (
        <div className="space-y-8">
          {misAutos.length === 0 ? (
            <div className="rounded-3xl border border-black/[0.06] bg-white p-12 text-center shadow-sm">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F2F2F7] text-[#6E6E73]">
                <CarFront className="h-6 w-6" />
              </div>
              <h2 className="text-lg font-semibold text-[#1D1D1F]">
                Todavía no publicaste un auto
              </h2>
              <p className="mt-1 text-sm text-[#6E6E73]">
                Publica tu vehículo en minutos y comienza a recibir solicitudes
                en Lima.
              </p>
              <Button
                asChild
                className="mt-5 h-10 rounded-full bg-[#0071E3] px-5 text-white hover:bg-[#0077ED]"
              >
                <Link href="/publicar">Publicar mi primer auto</Link>
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {misAutos.map((auto) => {
                const portada = auto.fotos[0];
                return (
                  <div
                    key={auto.id}
                    className="flex flex-col justify-between overflow-hidden rounded-3xl border border-black/[0.06] bg-white p-4 shadow-sm"
                  >
                    <div className="flex gap-4">
                      <div className="relative h-24 w-32 shrink-0 overflow-hidden rounded-2xl bg-[#F2F2F7]">
                        {portada ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={portada}
                            alt={`${auto.marca} ${auto.modelo}`}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-[#AEAEB2]">
                            <CarFront className="h-6 w-6" />
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-base font-semibold text-[#1D1D1F]">
                          {auto.marca} {auto.modelo} {auto.anio}
                        </h3>
                        <p className="mt-1 flex items-center gap-1 text-xs text-[#6E6E73]">
                          <MapPin className="h-3.5 w-3.5 text-[#0071E3]" />
                          {auto.distrito}
                        </p>
                        <p className="mt-2 text-base font-semibold text-[#1D1D1F]">
                          {formatSoles(auto.precio_dia)}{" "}
                          <span className="text-xs font-normal text-[#6E6E73]">
                            / día
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-[#F2F2F7] pt-3">
                      <Link
                        href={`/autos/${auto.id}`}
                        className="text-sm font-medium text-[#0071E3] hover:underline"
                      >
                        Ver detalle →
                      </Link>
                      <button
                        type="button"
                        onClick={() => eliminarAuto(auto.id)}
                        disabled={eliminandoId === auto.id}
                        className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        {eliminandoId === auto.id ? "Eliminando..." : "Eliminar"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Solicitudes recibidas para los autos del propietario */}
          {solicitudesRecibidas.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-lg font-semibold text-[#1D1D1F]">
                Solicitudes recibidas ({solicitudesRecibidas.length})
              </h2>
              <div className="space-y-3">
                {solicitudesRecibidas.map((sol) => {
                  const dias = calcularDiasAlquiler(
                    sol.fecha_inicio,
                    sol.fecha_fin,
                  );
                  const total =
                    sol.autos && dias > 0
                      ? dias * Number(sol.autos.precio_dia)
                      : 0;
                  return (
                    <div
                      key={sol.id}
                      className="flex flex-col justify-between gap-3 rounded-2xl border border-black/[0.06] bg-white p-4 shadow-sm sm:flex-row sm:items-center"
                    >
                      <div className="space-y-1">
                        <p className="text-sm font-semibold text-[#1D1D1F]">
                          {sol.autos
                            ? `${sol.autos.marca} ${sol.autos.modelo} ${sol.autos.anio}`
                            : "Auto publicado"}
                        </p>
                        <p className="flex items-center gap-1.5 text-xs text-[#6E6E73]">
                          <Calendar className="h-3.5 w-3.5 text-[#0071E3]" />
                          <span>
                            {formatFechaCorta(sol.fecha_inicio)} al{" "}
                            {formatFechaCorta(sol.fecha_fin)} ({dias}{" "}
                            {dias === 1 ? "día" : "días"})
                          </span>
                        </p>
                      </div>
                      <div className="flex items-center justify-between gap-4 sm:justify-end">
                        <span className="text-base font-semibold text-[#1D1D1F]">
                          {formatSoles(total)}
                        </span>
                        {sol.autos && (
                          <Link
                            href={`/autos/${sol.autos.id}`}
                            className="text-xs font-medium text-[#0071E3] hover:underline"
                          >
                            Ver auto
                          </Link>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {misSolicitudes.length === 0 ? (
            <div className="rounded-3xl border border-black/[0.06] bg-white p-12 text-center shadow-sm">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F2F2F7] text-[#6E6E73]">
                <Calendar className="h-6 w-6" />
              </div>
              <h2 className="text-lg font-semibold text-[#1D1D1F]">
                No has enviado solicitudes aún
              </h2>
              <p className="mt-1 text-sm text-[#6E6E73]">
                Explora autos disponibles en Lima y solicita las fechas que
                necesitas.
              </p>
              <Button
                asChild
                className="mt-5 h-10 rounded-full bg-[#0071E3] px-5 text-white hover:bg-[#0077ED]"
              >
                <Link href="/">Explorar autos</Link>
              </Button>
            </div>
          ) : (
            misSolicitudes.map((sol) => {
              const dias = calcularDiasAlquiler(sol.fecha_inicio, sol.fecha_fin);
              const total =
                sol.autos && dias > 0 ? dias * Number(sol.autos.precio_dia) : 0;
              return (
                <div
                  key={sol.id}
                  className="flex flex-col justify-between gap-3 rounded-2xl border border-black/[0.06] bg-white p-4 shadow-sm sm:flex-row sm:items-center"
                >
                  <div className="space-y-1">
                    <p className="text-base font-semibold text-[#1D1D1F]">
                      {sol.autos
                        ? `${sol.autos.marca} ${sol.autos.modelo} ${sol.autos.anio}`
                        : "Vehículo"}
                    </p>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#6E6E73]">
                      {sol.autos && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-[#0071E3]" />
                          {sol.autos.distrito}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-[#0071E3]" />
                        {formatFechaCorta(sol.fecha_inicio)} al{" "}
                        {formatFechaCorta(sol.fecha_fin)} ({dias}{" "}
                        {dias === 1 ? "día" : "días"})
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <span className="text-base font-semibold text-[#1D1D1F]">
                      {formatSoles(total)}
                    </span>
                    {sol.autos && (
                      <Link
                        href={`/autos/${sol.autos.id}`}
                        className="rounded-full bg-[#F5F5F7] px-3.5 py-1.5 text-xs font-medium text-[#1D1D1F] transition hover:bg-[#E5E5EA]"
                      >
                        Ver auto
                      </Link>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
