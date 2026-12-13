"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  CheckCircle2,
  MapPin,
  Settings2,
  Star,
  Trash2,
  UploadCloud,
  Users,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  DISTRITOS_LIMA,
  OPCIONES_ASIENTOS,
  TRANSMISIONES,
  formatSoles,
} from "@/lib/lima";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface FotoLocal {
  id: string;
  file: File;
  previewUrl: string;
}

interface PublicarAutoWizardProps {
  usuarioId: string;
}

const PASOS = [
  { numero: 1, titulo: "Fotos" },
  { numero: 2, titulo: "Datos del auto" },
  { numero: 3, titulo: "Precio y distrito" },
] as const;

const MAX_FOTOS = 8;
const MAX_MB = 5;

export function PublicarAutoWizard({ usuarioId }: PublicarAutoWizardProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const fotosRef = useRef<FotoLocal[]>([]);

  const [paso, setPaso] = useState<1 | 2 | 3>(1);
  const [fotos, setFotos] = useState<FotoLocal[]>([]);
  const [portadaId, setPortadaId] = useState<string | null>(null);
  const [arrastrando, setArrastrando] = useState(false);

  const [marca, setMarca] = useState("");
  const [modelo, setModelo] = useState("");
  const [anio, setAnio] = useState(String(new Date().getFullYear()));
  const [transmision, setTransmision] = useState<string>("Automático");
  const [asientos, setAsientos] = useState<string>("5");
  const [descripcion, setDescripcion] = useState("");

  const [precioDia, setPrecioDia] = useState("");
  const [distrito, setDistrito] = useState<string>("Miraflores");

  const [error, setError] = useState<string | null>(null);
  const [publicando, setPublicando] = useState(false);
  const [autoPublicadoId, setAutoPublicadoId] = useState<string | null>(null);

  useEffect(() => {
    fotosRef.current = fotos;
  }, [fotos]);

  useEffect(() => {
    return () => {
      for (const f of fotosRef.current) {
        URL.revokeObjectURL(f.previewUrl);
      }
    };
  }, []);

  const agregarArchivos = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setError(null);

    const disponibles = MAX_FOTOS - fotos.length;
    if (disponibles <= 0) {
      setError(`Puedes subir un máximo de ${MAX_FOTOS} fotos por publicación.`);
      return;
    }

    const nuevos: FotoLocal[] = [];
    const errores: string[] = [];

    for (const file of Array.from(fileList)) {
      if (nuevos.length >= disponibles) {
        errores.push(`Solo se agregaron hasta completar ${MAX_FOTOS} fotos.`);
        break;
      }
      if (!file.type.startsWith("image/")) {
        errores.push(`"${file.name}" no es una imagen válida.`);
        continue;
      }
      if (file.size > MAX_MB * 1024 * 1024) {
        errores.push(`"${file.name}" supera el límite de ${MAX_MB} MB.`);
        continue;
      }

      nuevos.push({
        id: crypto.randomUUID(),
        file,
        previewUrl: URL.createObjectURL(file),
      });
    }

    if (nuevos.length > 0) {
      setFotos((prev) => {
        const combinadas = [...prev, ...nuevos];
        if (!portadaId && combinadas[0]) {
          setPortadaId(combinadas[0].id);
        }
        return combinadas;
      });
    }

    if (errores.length > 0) {
      setError(errores[0]);
    }
  };

  const eliminarFoto = (id: string) => {
    setFotos((prev) => {
      const target = prev.find((f) => f.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      const restantes = prev.filter((f) => f.id !== id);
      if (portadaId === id) {
        setPortadaId(restantes[0]?.id ?? null);
      }
      return restantes;
    });
  };

  const fotoPortada =
    fotos.find((f) => f.id === portadaId) ?? fotos[0] ?? null;

  const avanzarPaso = () => {
    setError(null);
    if (paso === 1) {
      if (fotos.length === 0) {
        setError("Agrega al menos una foto de tu auto para continuar.");
        return;
      }
      setPaso(2);
      return;
    }

    if (paso === 2) {
      const anioNum = Number(anio);
      if (!marca.trim() || !modelo.trim()) {
        setError("Ingresa la marca y el modelo del auto.");
        return;
      }
      if (!Number.isInteger(anioNum) || anioNum < 1980 || anioNum > 2028) {
        setError("Ingresa un año válido (entre 1980 y 2028).");
        return;
      }
      setPaso(3);
    }
  };

  const publicarAuto = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const precioNum = Number(precioDia);
    if (!Number.isFinite(precioNum) || precioNum <= 0) {
      setError("El precio por día debe ser mayor que S/ 0.");
      return;
    }
    if (!distrito.trim()) {
      setError("Selecciona el distrito en Lima.");
      return;
    }
    if (fotos.length === 0) {
      setError("Debes incluir al menos una foto.");
      setPaso(1);
      return;
    }

    setPublicando(true);
    const supabase = createClient();
    const rutasSubidas: string[] = [];

    try {
      // Ordenar para que la foto portada quede primero en el arreglo "fotos"
      const ordenadas = fotoPortada
        ? [fotoPortada, ...fotos.filter((f) => f.id !== fotoPortada.id)]
        : fotos;

      const urlsPublicas: string[] = [];

      for (const item of ordenadas) {
        const extRaw = item.file.name.split(".").pop()?.toLowerCase() ?? "jpg";
        const ext = extRaw.replace(/[^a-z0-9]/g, "") || "jpg";
        const filePath = `${usuarioId}/${crypto.randomUUID()}.${ext}`;

        const { error: uploadError } = await supabase.storage
          .from("fotos-autos")
          .upload(filePath, item.file, {
            cacheControl: "3600",
            upsert: false,
            contentType: item.file.type || undefined,
          });

        if (uploadError) {
          throw new Error(`No se pudo subir la foto: ${uploadError.message}`);
        }

        rutasSubidas.push(filePath);
        const { data: urlData } = supabase.storage
          .from("fotos-autos")
          .getPublicUrl(filePath);

        urlsPublicas.push(urlData.publicUrl);
      }

      const { data: insertData, error: insertError } = await supabase
        .from("autos")
        .insert({
          propietario_id: usuarioId,
          marca: marca.trim(),
          modelo: modelo.trim(),
          anio: Number(anio),
          transmision: transmision || null,
          asientos: asientos ? Number(asientos) : null,
          descripcion: descripcion.trim() || null,
          precio_dia: Number(precioNum.toFixed(2)),
          distrito: distrito.trim(),
          fotos: urlsPublicas,
        })
        .select("id")
        .single();

      if (insertError) {
        throw new Error(`No se pudo guardar el auto: ${insertError.message}`);
      }

      setAutoPublicadoId(insertData.id);
    } catch (err: unknown) {
      if (rutasSubidas.length > 0) {
        await supabase.storage.from("fotos-autos").remove(rutasSubidas);
      }
      setError(
        err instanceof Error
          ? err.message
          : "Ocurrió un error al publicar el auto.",
      );
    } finally {
      setPublicando(false);
    }
  };

  if (autoPublicadoId) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-black/[0.06] bg-white p-8 text-center shadow-sm sm:p-10">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#1D1D1F]">
          ¡Tu auto ya está publicado!
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#6E6E73]">
          Tu{" "}
          <strong className="text-[#1D1D1F]">
            {marca} {modelo} {anio}
          </strong>{" "}
          ya aparece en AutoXpress para usuarios en {distrito} a{" "}
          <strong className="text-[#1D1D1F]">
            {formatSoles(Number(precioDia))} / día
          </strong>
          .
        </p>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button
            asChild
            className="h-11 rounded-full bg-[#0071E3] px-6 text-white hover:bg-[#0077ED]"
          >
            <Link href={`/autos/${autoPublicadoId}`}>Ver publicación</Link>
          </Button>
          <Button
            asChild
            variant="outline"
            className="h-11 rounded-full border-[#D1D1D6] px-6"
          >
            <Link href="/mis-autos">Ir a mis autos</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      {/* Encabezado e indicador de pasos */}
      <div className="mb-7 space-y-5">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-[#1D1D1F]">
            Publicar auto en Lima
          </h1>
          <p className="mt-1 text-sm text-[#6E6E73]">
            Completa estos 3 pasos para poner tu vehículo en alquiler en
            AutoXpress.
          </p>
        </div>

        <ol className="grid grid-cols-3 gap-2 sm:gap-3">
          {PASOS.map((item) => {
            const activo = paso === item.numero;
            const completado = paso > item.numero;
            return (
              <li
                key={item.numero}
                className={cn(
                  "flex items-center gap-2.5 rounded-2xl border px-3.5 py-2.5 text-sm transition",
                  activo
                    ? "border-[#0071E3] bg-white font-semibold text-[#1D1D1F] shadow-sm"
                    : completado
                      ? "border-black/[0.06] bg-white text-[#1D1D1F]"
                      : "border-transparent bg-black/[0.04] text-[#6E6E73]",
                )}
              >
                <span
                  className={cn(
                    "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                    activo
                      ? "bg-[#0071E3] text-white"
                      : completado
                        ? "bg-emerald-500 text-white"
                        : "bg-white text-[#6E6E73]",
                  )}
                >
                  {completado ? <Check className="h-3.5 w-3.5" /> : item.numero}
                </span>
                <span className="truncate">{item.titulo}</span>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Tarjeta principal del paso actual */}
      <form
        onSubmit={publicarAuto}
        className="rounded-3xl border border-black/[0.06] bg-white p-6 shadow-sm sm:p-8"
      >
        {/* PASO 1: FOTOS */}
        {paso === 1 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-[#1D1D1F]">
                Sube las fotos de tu auto
              </h2>
              <p className="mt-1 text-sm text-[#6E6E73]">
                Agrega hasta {MAX_FOTOS} fotos claras (máx. {MAX_MB} MB cada
                una) y elige cuál será la portada.
              </p>
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setArrastrando(true);
              }}
              onDragLeave={() => setArrastrando(false)}
              onDrop={(e) => {
                e.preventDefault();
                setArrastrando(false);
                agregarArchivos(e.dataTransfer.files);
              }}
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              className={cn(
                "flex cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed px-6 py-10 text-center transition",
                arrastrando
                  ? "border-[#0071E3] bg-[#0071E3]/5"
                  : "border-[#D1D1D6] bg-[#FAFAFC] hover:border-[#0071E3]/60 hover:bg-[#F5F9FF]",
              )}
            >
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0071E3]/10 text-[#0071E3]">
                <UploadCloud className="h-6 w-6" />
              </div>
              <p className="text-sm font-medium text-[#1D1D1F]">
                Arrastra tus fotos aquí o{" "}
                <span className="text-[#0071E3]">explora tus archivos</span>
              </p>
              <p className="mt-1 text-xs text-[#6E6E73]">
                JPG, PNG o WebP · Se recomienda formato horizontal
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => {
                  agregarArchivos(e.target.files);
                  e.target.value = "";
                }}
              />
            </div>

            {fotos.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-[#6E6E73]">
                  <span>
                    {fotos.length}{" "}
                    {fotos.length === 1 ? "foto cargada" : "fotos cargadas"}
                  </span>
                  <span>La foto marcada como portada irá primero</span>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {fotos.map((item) => {
                    const esPortada = fotoPortada?.id === item.id;
                    return (
                      <div
                        key={item.id}
                        className={cn(
                          "group relative aspect-[16/10] overflow-hidden rounded-2xl border-2 bg-[#F2F2F7]",
                          esPortada
                            ? "border-[#0071E3] ring-2 ring-[#0071E3]/20"
                            : "border-transparent",
                        )}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.previewUrl}
                          alt="Vista previa del auto"
                          className="h-full w-full object-cover"
                        />

                        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-2">
                          <button
                            type="button"
                            onClick={() => setPortadaId(item.id)}
                            className={cn(
                              "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium shadow-sm backdrop-blur-md transition",
                              esPortada
                                ? "bg-[#0071E3] text-white"
                                : "bg-white/90 text-[#1D1D1F] hover:bg-white",
                            )}
                          >
                            <Star
                              className={cn(
                                "h-3 w-3",
                                esPortada && "fill-current",
                              )}
                            />
                            {esPortada ? "Portada" : "Hacer portada"}
                          </button>

                          <button
                            type="button"
                            onClick={() => eliminarFoto(item.id)}
                            aria-label="Eliminar foto"
                            className="flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md transition hover:bg-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* PASO 2: DATOS DEL AUTO */}
        {paso === 2 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-[#1D1D1F]">
                Cuéntanos sobre tu vehículo
              </h2>
              <p className="mt-1 text-sm text-[#6E6E73]">
                Ingresa los datos principales para que los interesados puedan
                encontrarlo fácilmente.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="marca">Marca *</Label>
                <Input
                  id="marca"
                  placeholder="Ej. Toyota, Kia, Hyundai"
                  required
                  value={marca}
                  onChange={(e) => setMarca(e.target.value)}
                  className="h-11 rounded-xl border-[#D1D1D6] bg-[#FAFAFC] focus-visible:ring-[#0071E3]"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="modelo">Modelo *</Label>
                <Input
                  id="modelo"
                  placeholder="Ej. Corolla, Rio, Tucson"
                  required
                  value={modelo}
                  onChange={(e) => setModelo(e.target.value)}
                  className="h-11 rounded-xl border-[#D1D1D6] bg-[#FAFAFC] focus-visible:ring-[#0071E3]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="anio">Año *</Label>
                <Input
                  id="anio"
                  type="number"
                  min={1980}
                  max={2028}
                  required
                  value={anio}
                  onChange={(e) => setAnio(e.target.value)}
                  className="h-11 rounded-xl border-[#D1D1D6] bg-[#FAFAFC] focus-visible:ring-[#0071E3]"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="transmision">Transmisión</Label>
                <select
                  id="transmision"
                  value={transmision}
                  onChange={(e) => setTransmision(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[#D1D1D6] bg-[#FAFAFC] px-3 text-sm text-[#1D1D1F] focus:border-[#0071E3] focus:bg-white focus:outline-none"
                >
                  <option value="">Opcional</option>
                  {TRANSMISIONES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="asientos">Asientos</Label>
                <select
                  id="asientos"
                  value={asientos}
                  onChange={(e) => setAsientos(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[#D1D1D6] bg-[#FAFAFC] px-3 text-sm text-[#1D1D1F] focus:border-[#0071E3] focus:bg-white focus:outline-none"
                >
                  <option value="">Opcional</option>
                  {OPCIONES_ASIENTOS.map((num) => (
                    <option key={num} value={String(num)}>
                      {num} asientos
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="descripcion">Descripción (opcional)</Label>
              <textarea
                id="descripcion"
                rows={4}
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                placeholder="Describe el estado del auto, comodidades, horarios de entrega o condiciones de uso..."
                className="w-full rounded-2xl border border-[#D1D1D6] bg-[#FAFAFC] p-3.5 text-sm text-[#1D1D1F] placeholder:text-[#8E8E93] focus:border-[#0071E3] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0071E3]/15"
              />
            </div>
          </div>
        )}

        {/* PASO 3: PRECIO, DISTRITO Y CONFIRMACIÓN */}
        {paso === 3 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-[#1D1D1F]">
                Precio, distrito y confirmación
              </h2>
              <p className="mt-1 text-sm text-[#6E6E73]">
                Define tu tarifa diaria en soles y revisa cómo se verá tu
                publicación.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="precio-dia">Precio por día (S/) *</Label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#6E6E73]">
                    S/
                  </span>
                  <Input
                    id="precio-dia"
                    type="number"
                    min={1}
                    step="1"
                    placeholder="150"
                    required
                    value={precioDia}
                    onChange={(e) => setPrecioDia(e.target.value)}
                    className="h-11 rounded-xl border-[#D1D1D6] bg-[#FAFAFC] pl-10 focus-visible:ring-[#0071E3]"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="distrito">Distrito en Lima *</Label>
                <select
                  id="distrito"
                  required
                  value={distrito}
                  onChange={(e) => setDistrito(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[#D1D1D6] bg-[#FAFAFC] px-3 text-sm text-[#1D1D1F] focus:border-[#0071E3] focus:bg-white focus:outline-none"
                >
                  {DISTRITOS_LIMA.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Tarjeta de resumen previo */}
            <div className="rounded-3xl border border-[#E5E5EA] bg-[#F5F5F7] p-4 sm:p-5">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#6E6E73]">
                Vista previa de confirmación
              </p>
              <div className="flex flex-col gap-4 rounded-2xl bg-white p-4 shadow-sm sm:flex-row">
                <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-xl bg-[#F2F2F7] sm:w-44">
                  {fotoPortada ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={fotoPortada.previewUrl}
                      alt="Portada"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-[#8E8E93]">
                      <Camera className="h-6 w-6" />
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-lg font-semibold text-[#1D1D1F]">
                        {marca || "Marca"} {modelo || "Modelo"} {anio}
                      </h3>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#0071E3]/10 px-2.5 py-0.5 text-xs font-medium text-[#0071E3]">
                        <MapPin className="h-3 w-3" />
                        {distrito}
                      </span>
                    </div>

                    <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-[#6E6E73]">
                      {transmision && (
                        <span className="inline-flex items-center gap-1">
                          <Settings2 className="h-3.5 w-3.5" />
                          {transmision}
                        </span>
                      )}
                      {asientos && (
                        <span className="inline-flex items-center gap-1">
                          <Users className="h-3.5 w-3.5" />
                          {asientos} asientos
                        </span>
                      )}
                      <span>
                        {fotos.length}{" "}
                        {fotos.length === 1 ? "foto" : "fotos"}
                      </span>
                    </div>

                    {descripcion.trim() && (
                      <p className="mt-2 line-clamp-2 text-xs text-[#6E6E73]">
                        {descripcion}
                      </p>
                    )}
                  </div>

                  <p className="text-lg font-semibold text-[#1D1D1F]">
                    {Number(precioDia) > 0
                      ? formatSoles(Number(precioDia))
                      : "S/ —"}{" "}
                    <span className="text-xs font-normal text-[#6E6E73]">
                      / día
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Controles de navegación del wizard */}
        <div className="mt-8 flex items-center justify-between border-t border-[#F2F2F7] pt-5">
          {paso > 1 ? (
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setError(null);
                setPaso((prev) => (prev === 3 ? 2 : 1));
              }}
              disabled={publicando}
              className="h-11 rounded-full border-[#D1D1D6] px-5"
            >
              <ArrowLeft className="h-4 w-4" />
              Atrás
            </Button>
          ) : (
            <Button
              asChild
              type="button"
              variant="ghost"
              className="h-11 rounded-full text-[#6E6E73]"
            >
              <Link href="/">Cancelar</Link>
            </Button>
          )}

          {paso < 3 ? (
            <Button
              type="button"
              onClick={avanzarPaso}
              className="h-11 rounded-full bg-[#0071E3] px-6 text-white hover:bg-[#0077ED]"
            >
              <span>Continuar</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button
              type="submit"
              disabled={publicando}
              className="h-11 rounded-full bg-[#0071E3] px-7 text-white shadow-sm hover:bg-[#0077ED]"
            >
              {publicando ? "Publicando auto..." : "Confirmar y publicar"}
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
