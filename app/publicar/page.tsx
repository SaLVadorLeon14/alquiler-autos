import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { PublicarAutoWizard } from "@/components/publicar-auto-wizard";

async function PublicarContenido() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  const usuarioId = typeof data?.claims?.sub === "string" ? data.claims.sub : null;

  if (error || !usuarioId) {
    redirect("/auth/login?next=/publicar");
  }

  return <PublicarAutoWizard usuarioId={usuarioId} />;
}

export default function PublicarPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F5F5F7]">
      <SiteHeader />
      <main className="flex-1 px-4 pb-16 pt-8 sm:px-6 lg:px-8">
        <Suspense
          fallback={
            <div className="mx-auto max-w-3xl space-y-4">
              <div className="h-16 w-2/3 animate-pulse rounded-2xl bg-[#E5E5EA]" />
              <div className="h-96 animate-pulse rounded-3xl bg-white" />
            </div>
          }
        >
          <PublicarContenido />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
