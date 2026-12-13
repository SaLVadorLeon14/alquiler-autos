import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import type { Auto } from "@/lib/types";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { MarketplaceHome } from "@/components/marketplace-home";

function CatalogoSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 sm:pt-12 lg:px-8">
      <div className="mb-8 space-y-6">
        <div className="h-12 w-3/4 max-w-xl animate-pulse rounded-2xl bg-[#E5E5EA]" />
        <div className="h-24 w-full animate-pulse rounded-3xl bg-white" />
      </div>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <div
            key={n}
            className="h-80 animate-pulse rounded-3xl border border-black/[0.05] bg-white"
          />
        ))}
      </div>
    </div>
  );
}

async function AutosCatalogo() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("autos")
    .select(
      "id, propietario_id, marca, modelo, anio, transmision, asientos, descripcion, precio_dia, distrito, fotos, creado_en",
    )
    .order("creado_en", { ascending: false });

  if (error) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-red-200 bg-white p-8 text-center">
          <h2 className="text-lg font-semibold text-[#1D1D1F]">
            No pudimos cargar los autos en este momento
          </h2>
          <p className="mt-1 text-sm text-[#6E6E73]">
            Verifica tu conexión e intenta recargar la página.
          </p>
        </div>
      </div>
    );
  }

  const autos: Auto[] = (data ?? []).map((row) => ({
    ...row,
    precio_dia: Number(row.precio_dia),
    fotos: Array.isArray(row.fotos) ? row.fotos : [],
  }));

  return <MarketplaceHome autos={autos} />;
}

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F5F5F7]">
      <SiteHeader />
      <main className="flex-1">
        <Suspense fallback={<CatalogoSkeleton />}>
          <AutosCatalogo />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
