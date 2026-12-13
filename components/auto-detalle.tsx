"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  CarFront,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Heart,
  MapPin,
  Maximize2,
  Settings2,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import type { Auto } from "@/lib/types";
import {
  calcularDiasAlquiler,
  formatFechaCorta,
  formatSoles,
  getHoyLimaISO,
} from "@/lib/lima";
import { createClient } from "@/lib/supabase/client";
import { useFavoritos } from "@/hooks/use-favoritos";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface AutoDetalleProps {
  auto: Auto;
  usuarioId: string | null;
}

export function AutoDetalle({ auto, usuarioId }: AutoDetalleProps) {
  const router = useRouter();
  const { esFavorito, toggleFavorito, hidratado } = useFavoritos();
  const favorito = hidratado && esFavorito(auto.id);

  const fotos = Array.isArray(auto.fotos) ? auto.fotos.filter(Boolean) : [];
  const [fotoActiva, setFotoActiva] = useState(0);
  const [lightboxAbierto, setLightboxAbierto] = useState(false);

  const hoy = getHoyLimaISO();
  const [fechaInicio, setFechaInicio] = useState(hoy);
  const [fechaFin, setFechaFin] = useState(hoy);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [solicitudExitosa, setSolicitudExitosa] = useState(false);

  const esPropietario = Boolean(usuarioId && auto.propietario_id === usuarioId);
  const dias = calcularDiasAlquiler(fechaInicio, fechaFin);
  const total = dias * Number(auto.precio_dia);

  const fotoActual = fotos[fotoActiva] ?? null;
  const esSupabaseImg = (url: string) => url.includes(".supabase.co/");

  const irFotoAnterior = () => {
    setFotoActiva((prev) => (prev === 0 ? fotos.length - 1 : prev - 1));
  };

  const irFotoSiguiente = () => {
    setFotoActiva((prev) => (prev === fotos.length - 1 ? 0 : prev + 1));
  };

  const handleFechaInicioChange = (nuevaInicio: string) => {
    setFechaInicio(nuevaInicio);
    if (nuevaInicio && (!fechaFin || fechaFin < nuevaInicio)) {
      setFechaFin(nuevaInicio);
    }
    setError(null);
  };

  const handleFechaFinChange = (nuevaFin: string) => {
    setFechaFin(nuevaFin);
    setError(null);
  };

  const handleSolicitarAlquiler = async (
    e: React.FormEvent<HTMLFormElement>,
  ) => {
    e.preventDefault();
    setError(null);

    if (!usuarioId) {
      router.push(`/auth/login?next=${encodeURIComponent(`/autos/${auto.id}`)}`);
      return;
    }

    if (esPropietario) {
      setError("No puedes solicitar el alquiler de tu propio auto.");
      return;
    }

    if (!fechaInicio || !fechaFin || dias <= 0) {
      setError("Selecciona un rango de fechas válido.");
      return;
    }

    if (fechaInicio < hoy) {
      setError("La fecha de inicio no puede ser anterior a hoy.");
      return;
    }

    setEnviando(true);
    try {
      const supabase = createClient();
      const { error: insertError } = await supabase.from("solicitudes").insert({
        auto_id: auto.id,
        cliente_id: usuarioId,
        fecha_inicio: fechaInicio,
        fecha_fin: fechaFin,
      });

      if (insertError) throw insertError;
      setSolicitudExitosa(true);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "No se pudo enviar la solicitud.";
      setError(msg);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-6 sm:px-6 sm:pt-8 lg:px-8">
      {/* Navegación superior */}
      <div className="mb-5 flex items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-sm font-medium text-[#1D1D1F] shadow-sm ring-1 ring-black/[0.06] transition hover:bg-[#FAFAFC]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Volver a explorar</span>
        </Link>

        <button
          type="button"
          onClick={() => toggleFavorito(auto.id)}
          className={cn(
            "inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium shadow-sm ring-1 ring-black/[0.06] transition active:scale-95",
            favorito ? "text-red-500" : "text-[#1D1D1F] hover:text-red-500",
          )}
        >
          <Heart className={cn("h-4 w-4", favorito && "fill-current")} />
          <span>{favorito ? "Guardado" : "Guardar"}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Columna izquierda: Galería e información */}
        <div className="space-y-6 lg:col-span-7">
          {/* Galería principal */}
          <div className="space-y-3">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-3xl border border-black/[0.06] bg-white shadow-sm">
              {fotoActual ? (
                <>
                  {esSupabaseImg(fotoActual) ? (
                    <Image
                      src={fotoActual}
                      alt={`${auto.marca} ${auto.modelo} - Foto ${fotoActiva + 1}`}
                      fill
                      preload
                      sizes="(max-width: 1024px) 100vw, 60vw"
                      className="object-cover"
                    />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={fotoActual}
                      alt={`${auto.marca} ${auto.modelo} - Foto ${fotoActiva + 1}`}
                      className="h-full w-full object-cover"
                    />
                  )}

                  <button
                    type="button"
                    onClick={() => setLightboxAbierto(true)}
                    aria-label="Ampliar foto"
                    className="absolute bottom-3.5 right-3.5 inline-flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-md transition hover:bg-black/75"
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                    <span>Ampliar</span>
                  </button>

                  {fotos.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={irFotoAnterior}
                        aria-label="Foto anterior"
                        className="absolute left-3.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#1D1D1F] shadow-md backdrop-blur-md transition hover:bg-white"
                      >
                        <ChevronLeft className="h-5 w-5" />
                      </button>
                      <button
                        type="button"
                        onClick={irFotoSiguiente}
                        aria-label="Siguiente foto"
                        className="absolute right-3.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#1D1D1F] shadow-md backdrop-blur-md transition hover:bg-white"
                      >
                        <ChevronRight className="h-5 w-5" />
                      </button>
                      <span className="absolute bottom-3.5 left-3.5 rounded-full bg-black/60 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-md">
                        {fotoActiva + 1} / {fotos.length}
                      </span>
                    </>
                  )}
                </>
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-[#AEAEB2]">
                  <CarFront className="h-12 w-12 stroke-[1.5]" />
                  <span className="text-sm font-medium">
                    Este auto aún no tiene fotos
                  </span>
                </div>
              )}
            </div>

            {/* Miniaturas */}
            {fotos.length > 1 && (
              <div className="no-scrollbar flex gap-2.5 overflow-x-auto pb-1">
                {fotos.map((url, idx) => (
                  <button
                    key={`${url}-${idx}`}
                    type="button"
                    onClick={() => setFotoActiva(idx)}
                    aria-label={`Ver foto ${idx + 1}`}
                    className={cn(
                      "relative h-16 w-24 shrink-0 overflow-hidden rounded-2xl border-2 bg-[#F2F2F7] transition",
                      idx === fotoActiva
                        ? "border-[#0071E3] ring-2 ring-[#0071E3]/20"
                        : "border-transparent opacity-75 hover:opacity-100",
                    )}
                  >
                    {esSupabaseImg(url) ? (
                      <Image
                        src={url}
                        alt={`Miniatura ${idx + 1}`}
                        fill
                        sizes="96px"
                        className="object-cover"
                      />
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={url}
                        alt={`Miniatura ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Ficha técnica del auto */}
          <div className="rounded-3xl border border-black/[0.06] bg-white p-6 shadow-sm sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-[#0071E3]/10 px-3 py-1 text-xs font-medium text-[#0071E3]">
                  <MapPin className="h-3.5 w-3.5" />
                  <span>{auto.distrito}, Lima</span>
                </div>
                <h1 className="text-2xl font-semibold tracking-tight text-[#1D1D1F] sm:text-3xl">
                  {auto.marca} {auto.modelo}
                </h1>
              </div>

              <span className="rounded-2xl bg-[#F5F5F7] px-3.5 py-1.5 text-sm font-semibold text-[#1D1D1F]">
                Año {auto.anio}
              </span>
            </div>

            {/* Datos disponibles */}
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded-2xl bg-[#F5F5F7] p-3.5">
                <p className="text-xs text-[#6E6E73]">Año</p>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-[#1D1D1F]">
                  <Calendar className="h-4 w-4 text-[#0071E3]" />
                  {auto.anio}
                </p>
              </div>

              {auto.transmision && (
                <div className="rounded-2xl bg-[#F5F5F7] p-3.5">
                  <p className="text-xs text-[#6E6E73]">Transmisión</p>
                  <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-[#1D1D1F]">
                    <Settings2 className="h-4 w-4 text-[#0071E3]" />
                    {auto.transmision}
                  </p>
                </div>
              )}

              {auto.asientos && (
                <div className="rounded-2xl bg-[#F5F5F7] p-3.5">
                  <p className="text-xs text-[#6E6E73]">Capacidad</p>
                  <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-[#1D1D1F]">
                    <Users className="h-4 w-4 text-[#0071E3]" />
                    {auto.asientos} asientos
                  </p>
                </div>
              )}
            </div>

            {/* Descripción */}
            <div className="mt-6 border-t border-[#F2F2F7] pt-6">
              <h2 className="text-base font-semibold text-[#1D1D1F]">
                Descripción del propietario
              </h2>
              {auto.descripcion ? (
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#48484A]">
                  {auto.descripcion}
                </p>
              ) : (
                <p className="mt-2 text-sm text-[#8E8E93]">
                  El propietario no agregó una descripción adicional.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Columna derecha: Tarjeta de fechas y solicitud */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-3xl border border-black/[0.06] bg-white p-6 shadow-[0_8px_30px_rgba(0,0,0,0.05)] sm:p-7">
            <div className="flex items-baseline justify-between border-b border-[#F2F2F7] pb-5">
              <div>
                <span className="text-3xl font-semibold tracking-tight text-[#1D1D1F]">
                  {formatSoles(auto.precio_dia)}
                </span>
                <span className="ml-1.5 text-sm text-[#6E6E73]">/ día</span>
              </div>
              {esPropietario && (
                <span className="rounded-full bg-[#0071E3]/10 px-3 py-1 text-xs font-medium text-[#0071E3]">
                  Tu publicación
                </span>
              )}
            </div>

            {solicitudExitosa ? (
              <div className="py-6 text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <h2 className="text-xl font-semibold text-[#1D1D1F]">
                  ¡Solicitud enviada!
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#6E6E73]">
                  Tu solicitud para el{" "}
                  <strong className="text-[#1D1D1F]">
                    {auto.marca} {auto.modelo}
                  </strong>{" "}
                  del{" "}
                  <strong className="text-[#1D1D1F]">
                    {formatFechaCorta(fechaInicio)}
                  </strong>{" "}
                  al{" "}
                  <strong className="text-[#1D1D1F]">
                    {formatFechaCorta(fechaFin)}
                  </strong>{" "}
                  ({dias} {dias === 1 ? "día" : "días"} ·{" "}
                  {formatSoles(total)}) quedó registrada.
                </p>
                <div className="mt-6 flex flex-col gap-2.5">
                  <Button
                    asChild
                    className="h-11 w-full rounded-xl bg-[#0071E3] text-white hover:bg-[#0077ED]"
                  >
                    <Link href="/mis-autos">Ver mis solicitudes</Link>
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setSolicitudExitosa(false)}
                    className="h-10 w-full rounded-xl text-[#6E6E73]"
                  >
                    Hacer otra solicitud
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSolicitarAlquiler} className="mt-5 space-y-5">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="fecha-inicio"
                      className="text-xs font-medium text-[#6E6E73]"
                    >
                      Fecha de inicio
                    </Label>
                    <input
                      id="fecha-inicio"
                      type="date"
                      min={hoy}
                      required
                      value={fechaInicio}
                      onChange={(e) => handleFechaInicioChange(e.target.value)}
                      className="h-11 w-full rounded-xl border border-[#D1D1D6] bg-[#FAFAFC] px-3 text-sm text-[#1D1D1F] focus:border-[#0071E3] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0071E3]/15"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label
                      htmlFor="fecha-fin"
                      className="text-xs font-medium text-[#6E6E73]"
                    >
                      Fecha de fin
                    </Label>
                    <input
                      id="fecha-fin"
                      type="date"
                      min={fechaInicio || hoy}
                      required
                      value={fechaFin}
                      onChange={(e) => handleFechaFinChange(e.target.value)}
                      className="h-11 w-full rounded-xl border border-[#D1D1D6] bg-[#FAFAFC] px-3 text-sm text-[#1D1D1F] focus:border-[#0071E3] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0071E3]/15"
                    />
                  </div>
                </div>

                {/* Desglose de precio */}
                <div className="space-y-2.5 rounded-2xl bg-[#F5F5F7] p-4">
                  <div className="flex items-center justify-between text-sm text-[#48484A]">
                    <span>
                      {formatSoles(auto.precio_dia)} ×{" "}
                      {dias > 0 ? `${dias} ${dias === 1 ? "día" : "días"}` : "—"}
                    </span>
                    <span className="font-medium text-[#1D1D1F]">
                      {dias > 0 ? formatSoles(total) : "—"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-t border-black/[0.06] pt-2.5">
                    <span className="text-sm font-semibold text-[#1D1D1F]">
                      Total estimado
                    </span>
                    <span className="text-xl font-semibold text-[#1D1D1F]">
                      {dias > 0 ? formatSoles(total) : "—"}
                    </span>
                  </div>
                </div>

                {error && (
                  <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
                    {error}
                  </div>
                )}

                {esPropietario ? (
                  <Button
                    asChild
                    variant="outline"
                    className="h-12 w-full rounded-xl border-[#D1D1D6] text-sm font-medium"
                  >
                    <Link href="/mis-autos">Gestionar en Mis autos</Link>
                  </Button>
                ) : (
                  <Button
                    type="submit"
                    disabled={enviando || dias <= 0}
                    className="h-12 w-full rounded-xl bg-[#0071E3] text-base font-medium text-white shadow-sm transition hover:bg-[#0077ED]"
                  >
                    {enviando
                      ? "Enviando solicitud..."
                      : usuarioId
                        ? "Solicitar alquiler"
                        : "Inicia sesión para solicitar alquiler"}
                  </Button>
                )}

                <div className="flex items-start gap-2 text-xs leading-relaxed text-[#6E6E73]">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0071E3]" />
                  <span>
                    Sin pagos en línea. Al enviar la solicitud, coordinas la
                    entrega en {auto.distrito} y el pago directamente con el
                    propietario.
                  </span>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Lightbox de fotos */}
      {lightboxAbierto && fotoActual && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
          onClick={() => setLightboxAbierto(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxAbierto(false)}
            aria-label="Cerrar visor"
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
          >
            <X className="h-5 w-5" />
          </button>

          <div
            className="relative max-h-[85vh] w-full max-w-5xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={fotoActual}
              alt={`${auto.marca} ${auto.modelo}`}
              className="mx-auto max-h-[82vh] w-auto rounded-2xl object-contain"
            />
            {fotos.length > 1 && (
              <div className="mt-4 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={irFotoAnterior}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <span className="text-sm text-white/80">
                  {fotoActiva + 1} / {fotos.length}
                </span>
                <button
                  type="button"
                  onClick={irFotoSiguiente}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
