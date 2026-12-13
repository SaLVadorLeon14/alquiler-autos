import Link from "next/link";
import { Suspense } from "react";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

async function ErrorContent({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;

  return (
    <p className="mt-2 text-sm text-[#6E6E73]">
      {params?.error
        ? `Detalle: ${params.error}`
        : "Ocurrió un problema al procesar la autenticación. Inténtalo de nuevo."}
    </p>
  );
}

export default function AuthErrorPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <div className="rounded-3xl border border-[#E5E5EA] bg-white p-8 text-center shadow-sm">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
        <AlertCircle className="h-6 w-6" />
      </div>
      <h1 className="text-2xl font-semibold tracking-tight text-[#1D1D1F]">
        No pudimos completar el acceso
      </h1>
      <Suspense fallback={<p className="mt-2 text-sm text-[#6E6E73]">Cargando...</p>}>
        <ErrorContent searchParams={searchParams} />
      </Suspense>
      <Button
        asChild
        className="mt-6 h-11 w-full rounded-xl bg-[#0071E3] text-white hover:bg-[#0077ED]"
      >
        <Link href="/auth/login">Volver a iniciar sesión</Link>
      </Button>
    </div>
  );
}
