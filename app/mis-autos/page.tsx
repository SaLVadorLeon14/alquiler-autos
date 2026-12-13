import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Auto, SolicitudConAuto } from "@/lib/types";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { MisAutosPanel } from "@/components/mis-autos-panel";

async function MisAutosContenido() {
  const supabase = await createClient();
  const { data: claimsData, error: authError } = await supabase.auth.getClaims();
  const usuarioId =
    typeof claimsData?.claims?.sub === "string" ? claimsData.claims.sub : null;

  if (authError || !usuarioId) {
    redirect("/auth/login?next=/mis-autos");
  }

  const [{ data: autosData }, { data: solicitudesData }] = await Promise.all([
    supabase
      .from("autos")
      .select(
        "id, propietario_id, marca, modelo, anio, transmision, asientos, descripcion, precio_dia, distrito, fotos, creado_en",
      )
      .eq("propietario_id", usuarioId)
      .order("creado_en", { ascending: false }),
    supabase
      .from("solicitudes")
      .select(
        "id, auto_id, cliente_id, fecha_inicio, fecha_fin, creado_en, autos(id, marca, modelo, anio, distrito, precio_dia, fotos, propietario_id)",
      )
      .order("creado_en", { ascending: false }),
  ]);

  const misAutos: Auto[] = (autosData ?? []).map((row) => ({
    ...row,
    precio_dia: Number(row.precio_dia),
    fotos: Array.isArray(row.fotos) ? row.fotos : [],
  }));

  const todasSolicitudes = ((solicitudesData ?? []) as unknown[]).map((raw) => {
    const row = raw as Record<string, unknown>;
    const autoRelRaw = row.autos;
    const autoRel = Array.isArray(autoRelRaw) ? autoRelRaw[0] : autoRelRaw;
    return {
      id: String(row.id),
      auto_id: String(row.auto_id),
      cliente_id: String(row.cliente_id),
      fecha_inicio: String(row.fecha_inicio),
      fecha_fin: String(row.fecha_fin),
      creado_en: String(row.creado_en),
      autos: autoRel
        ? {
            ...(autoRel as SolicitudConAuto["autos"]),
            precio_dia: Number((autoRel as { precio_dia: unknown }).precio_dia),
            fotos: Array.isArray((autoRel as { fotos: unknown }).fotos)
              ? ((autoRel as { fotos: string[] }).fotos)
              : [],
          }
        : null,
    } as SolicitudConAuto;
  });

  const misSolicitudes = todasSolicitudes.filter(
    (s) => s.cliente_id === usuarioId,
  );
  const solicitudesRecibidas = todasSolicitudes.filter(
    (s) => s.autos?.propietario_id === usuarioId,
  );

  return (
    <MisAutosPanel
      misAutos={misAutos}
      solicitudesRecibidas={solicitudesRecibidas}
      misSolicitudes={misSolicitudes}
    />
  );
}

export default function MisAutosPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F5F5F7]">
      <SiteHeader />
      <main className="flex-1 px-4 pb-16 pt-8 sm:px-6 lg:px-8">
        <Suspense
          fallback={
            <div className="mx-auto max-w-5xl space-y-4">
              <div className="h-12 w-1/2 animate-pulse rounded-2xl bg-[#E5E5EA]" />
              <div className="h-64 animate-pulse rounded-3xl bg-white" />
            </div>
          }
        >
          <MisAutosContenido />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
