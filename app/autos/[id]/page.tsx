import { Suspense } from "react";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Auto } from "@/lib/types";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { AutoDetalle } from "@/components/auto-detalle";

function DetalleSkeleton() {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="aspect-[16/10] w-full animate-pulse rounded-3xl bg-[#E5E5EA]" />
          <div className="h-64 animate-pulse rounded-3xl bg-white" />
        </div>
        <div className="lg:col-span-5">
          <div className="h-96 animate-pulse rounded-3xl bg-white" />
        </div>
      </div>
    </div>
  );
}

async function AutoDetalleLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: autoRow, error }, { data: claimsData }] = await Promise.all([
    supabase
      .from("autos")
      .select(
        "id, propietario_id, marca, modelo, anio, transmision, asientos, descripcion, precio_dia, distrito, fotos, creado_en",
      )
      .eq("id", id)
      .maybeSingle(),
    supabase.auth.getClaims(),
  ]);

  if (error || !autoRow) {
    notFound();
  }

  const auto: Auto = {
    ...autoRow,
    precio_dia: Number(autoRow.precio_dia),
    fotos: Array.isArray(autoRow.fotos) ? autoRow.fotos : [],
  };

  const usuarioId =
    typeof claimsData?.claims?.sub === "string" ? claimsData.claims.sub : null;

  return <AutoDetalle auto={auto} usuarioId={usuarioId} />;
}

export default function AutoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-[#F5F5F7]">
      <SiteHeader />
      <main className="flex-1">
        <Suspense fallback={<DetalleSkeleton />}>
          <AutoDetalleLoader params={params} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
