"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CarFront,
  Heart,
  Plus,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import type { Auto } from "@/lib/types";
import { DISTRITOS_LIMA, TRANSMISIONES } from "@/lib/lima";
import { useFavoritos } from "@/hooks/use-favoritos";
import { AutoCard } from "@/components/auto-card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface MarketplaceHomeProps {
  autos: Auto[];
}

type OrdenTipo = "recientes" | "precio_asc" | "precio_desc";

export function MarketplaceHome({ autos }: MarketplaceHomeProps) {
  const searchParams = useSearchParams();
  const { favoritos, hidratado } = useFavoritos();

  const [busqueda, setBusqueda] = useState("");
  const [distrito, setDistrito] = useState("todos");
  const [transmision, setTransmision] = useState("todas");
  const [precioMax, setPrecioMax] = useState("todos");
  const [asientosMin, setAsientosMin] = useState("todos");
  const [orden, setOrden] = useState<OrdenTipo>("recientes");
  const [soloFavoritos, setSoloFavoritos] = useState(
    searchParams.get("favoritos") === "1",
  );
  const [mostrarFiltrosMovil, setMostrarFiltrosMovil] = useState(false);

  useEffect(() => {
    setSoloFavoritos(searchParams.get("favoritos") === "1");
  }, [searchParams]);

  const distritosDisponibles = useMemo(() => {
    const base = new Set<string>(DISTRITOS_LIMA);
    for (const auto of autos) {
      if (auto.distrito) base.add(auto.distrito);
    }
    return Array.from(base);
  }, [autos]);

  const autosFiltrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    const maxPrecioNum = precioMax === "todos" ? null : Number(precioMax);
    const minAsientosNum = asientosMin === "todos" ? null : Number(asientosMin);

    const filtrados = autos.filter((auto) => {
      if (q) {
        const texto = `${auto.marca} ${auto.modelo} ${auto.anio} ${auto.distrito}`.toLowerCase();
        if (!texto.includes(q)) return false;
      }
      if (distrito !== "todos" && auto.distrito !== distrito) {
        return false;
      }
      if (
        transmision !== "todas" &&
        (auto.transmision ?? "").toLowerCase() !== transmision.toLowerCase()
      ) {
        return false;
      }
      if (maxPrecioNum !== null && Number(auto.precio_dia) > maxPrecioNum) {
        return false;
      }
      if (
        minAsientosNum !== null &&
        (auto.asientos === null || auto.asientos < minAsientosNum)
      ) {
        return false;
      }
      if (soloFavoritos) {
        if (!hidratado) return true;
        if (!favoritos.includes(auto.id)) return false;
      }
      return true;
    });

    if (orden === "precio_asc") {
      return [...filtrados].sort(
        (a, b) => Number(a.precio_dia) - Number(b.precio_dia),
      );
    }
    if (orden === "precio_desc") {
      return [...filtrados].sort(
        (a, b) => Number(b.precio_dia) - Number(a.precio_dia),
      );
    }
    return filtrados;
  }, [
    autos,
    busqueda,
    distrito,
    transmision,
    precioMax,
    asientosMin,
    soloFavoritos,
    hidratado,
    favoritos,
    orden,
  ]);

  const hayFiltrosActivos =
    busqueda.trim() !== "" ||
    distrito !== "todos" ||
    transmision !== "todas" ||
    precioMax !== "todos" ||
    asientosMin !== "todos" ||
    soloFavoritos;

  const limpiarFiltros = () => {
    setBusqueda("");
    setDistrito("todos");
    setTransmision("todas");
    setPrecioMax("todos");
    setAsientosMin("todos");
    setSoloFavoritos(false);
    setOrden("recientes");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 sm:pt-12 lg:px-8">
      {/* Cabecera de búsqueda minimalista */}
      <section className="mb-8 space-y-6">
        <div className="max-w-2xl space-y-2.5">
          <h1 className="text-3xl font-semibold tracking-tight text-[#1D1D1F] sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
            Alquila un auto en Lima, directo de su dueño.
          </h1>
          <p className="text-base text-[#6E6E73] sm:text-lg">
            Explora vehículos disponibles por distrito, compara precios en soles y
            envía tu solicitud en minutos.
          </p>
        </div>

        {/* Barra de búsqueda y controles */}
        <div className="rounded-3xl border border-black/[0.06] bg-white p-3 shadow-[0_4px_20px_rgba(0,0,0,0.03)] sm:p-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8E8E93]" />
              <input
                type="text"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar por marca o modelo (ej. Toyota Yaris, Kia Rio...)"
                aria-label="Buscar por marca o modelo"
                className="h-11 w-full rounded-2xl border border-[#E5E5EA] bg-[#FAFAFC] pl-10 pr-9 text-sm text-[#1D1D1F] placeholder:text-[#8E8E93] transition focus:border-[#0071E3] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0071E3]/15"
              />
              {busqueda && (
                <button
                  type="button"
                  onClick={() => setBusqueda("")}
                  aria-label="Limpiar búsqueda"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#8E8E93] hover:bg-black/5 hover:text-[#1D1D1F]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSoloFavoritos((prev) => !prev)}
                className={cn(
                  "inline-flex h-11 items-center gap-2 rounded-2xl border px-4 text-sm font-medium transition",
                  soloFavoritos
                    ? "border-[#0071E3] bg-[#0071E3]/10 text-[#0071E3]"
                    : "border-[#E5E5EA] bg-white text-[#1D1D1F] hover:bg-[#FAFAFC]",
                )}
              >
                <Heart
                  className={cn(
                    "h-4 w-4",
                    soloFavoritos && "fill-[#0071E3] text-[#0071E3]",
                  )}
                />
                <span>Favoritos</span>
                {hidratado && favoritos.length > 0 && (
                  <span className="rounded-full bg-[#F2F2F7] px-1.5 py-0.5 text-xs text-[#1D1D1F]">
                    {favoritos.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setMostrarFiltrosMovil((prev) => !prev)}
                className="inline-flex h-11 items-center gap-2 rounded-2xl border border-[#E5E5EA] bg-white px-4 text-sm font-medium text-[#1D1D1F] transition hover:bg-[#FAFAFC] md:hidden"
              >
                <SlidersHorizontal className="h-4 w-4 text-[#0071E3]" />
                <span>Filtros</span>
              </button>
            </div>
          </div>

          {/* Filtros secundarios */}
          <div
            className={cn(
              "mt-3 grid grid-cols-1 gap-2.5 border-t border-[#F2F2F7] pt-3 sm:grid-cols-2 lg:grid-cols-4",
              !mostrarFiltrosMovil && "hidden md:grid",
            )}
          >
            <select
              value={distrito}
              onChange={(e) => setDistrito(e.target.value)}
              aria-label="Filtrar por distrito"
              className="h-10 rounded-xl border border-[#E5E5EA] bg-[#FAFAFC] px-3 text-sm text-[#1D1D1F] focus:border-[#0071E3] focus:bg-white focus:outline-none"
            >
              <option value="todos">Todos los distritos de Lima</option>
              {distritosDisponibles.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>

            <select
              value={transmision}
              onChange={(e) => setTransmision(e.target.value)}
              aria-label="Filtrar por transmisión"
              className="h-10 rounded-xl border border-[#E5E5EA] bg-[#FAFAFC] px-3 text-sm text-[#1D1D1F] focus:border-[#0071E3] focus:bg-white focus:outline-none"
            >
              <option value="todas">Cualquier transmisión</option>
              {TRANSMISIONES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>

            <select
              value={precioMax}
              onChange={(e) => setPrecioMax(e.target.value)}
              aria-label="Precio máximo por día"
              className="h-10 rounded-xl border border-[#E5E5EA] bg-[#FAFAFC] px-3 text-sm text-[#1D1D1F] focus:border-[#0071E3] focus:bg-white focus:outline-none"
            >
              <option value="todos">Cualquier precio / día</option>
              <option value="120">Hasta S/ 120 / día</option>
              <option value="180">Hasta S/ 180 / día</option>
              <option value="250">Hasta S/ 250 / día</option>
              <option value="350">Hasta S/ 350 / día</option>
            </select>

            <div className="grid grid-cols-2 gap-2">
              <select
                value={asientosMin}
                onChange={(e) => setAsientosMin(e.target.value)}
                aria-label="Asientos mínimos"
                className="h-10 rounded-xl border border-[#E5E5EA] bg-[#FAFAFC] px-3 text-sm text-[#1D1D1F] focus:border-[#0071E3] focus:bg-white focus:outline-none"
              >
                <option value="todos">Asientos</option>
                <option value="4">4+ asientos</option>
                <option value="5">5+ asientos</option>
                <option value="7">7+ asientos</option>
              </select>

              <select
                value={orden}
                onChange={(e) => setOrden(e.target.value as OrdenTipo)}
                aria-label="Ordenar resultados"
                className="h-10 rounded-xl border border-[#E5E5EA] bg-[#FAFAFC] px-3 text-sm text-[#1D1D1F] focus:border-[#0071E3] focus:bg-white focus:outline-none"
              >
                <option value="recientes">Recientes</option>
                <option value="precio_asc">Menor precio</option>
                <option value="precio_desc">Mayor precio</option>
              </select>
            </div>
          </div>
        </div>

        {/* Resumen de resultados */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-[#6E6E73]">
          <p>
            {autosFiltrados.length === 1
              ? "1 auto disponible"
              : `${autosFiltrados.length} autos disponibles`}
            {distrito !== "todos" ? ` en ${distrito}` : " en Lima"}
          </p>
          {hayFiltrosActivos && (
            <button
              type="button"
              onClick={limpiarFiltros}
              className="font-medium text-[#0071E3] hover:underline"
            >
              Limpiar filtros
            </button>
          )}
        </div>
      </section>

      {/* Cuadrícula de autos o estados vacíos */}
      {autos.length === 0 ? (
        <div className="rounded-3xl border border-black/[0.06] bg-white px-6 py-16 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0071E3]/10 text-[#0071E3]">
            <CarFront className="h-7 w-7" />
          </div>
          <h2 className="text-xl font-semibold text-[#1D1D1F]">
            Aún no hay autos publicados
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#6E6E73]">
            Sé el primero en compartir tu vehículo en AutoXpress y empieza a
            recibir solicitudes de alquiler en Lima.
          </p>
          <Button
            asChild
            className="mt-6 h-11 rounded-full bg-[#0071E3] px-6 text-white hover:bg-[#0077ED]"
          >
            <Link href="/publicar" className="inline-flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Publicar mi auto
            </Link>
          </Button>
        </div>
      ) : autosFiltrados.length === 0 ? (
        <div className="rounded-3xl border border-black/[0.06] bg-white px-6 py-16 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F2F2F7] text-[#6E6E73]">
            {soloFavoritos ? (
              <Heart className="h-6 w-6" />
            ) : (
              <Search className="h-6 w-6" />
            )}
          </div>
          <h2 className="text-xl font-semibold text-[#1D1D1F]">
            {soloFavoritos
              ? "No tienes autos en favoritos todavía"
              : "No encontramos autos con esos filtros"}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#6E6E73]">
            {soloFavoritos
              ? "Toca el ícono de corazón en cualquier auto para guardarlo en este navegador."
              : "Prueba cambiando el distrito, aumentando el precio máximo o limpiando la búsqueda."}
          </p>
          <Button
            type="button"
            onClick={limpiarFiltros}
            className="mt-6 h-10 rounded-full bg-[#0071E3] px-6 text-white hover:bg-[#0077ED]"
          >
            Ver todos los autos
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {autosFiltrados.map((auto, idx) => (
            <AutoCard key={auto.id} auto={auto} preload={idx < 3} />
          ))}
        </div>
      )}
    </div>
  );
}
