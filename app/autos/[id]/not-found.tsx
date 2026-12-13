import Link from "next/link";
import { CarFront } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";

export default function AutoNotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F5F5F7]">
      <SiteHeader />
      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <div className="max-w-md rounded-3xl border border-black/[0.06] bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F2F2F7] text-[#6E6E73]">
            <CarFront className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#1D1D1F]">
            Auto no encontrado
          </h1>
          <p className="mt-2 text-sm text-[#6E6E73]">
            Es posible que este vehículo haya sido retirado o que el enlace no
            sea válido.
          </p>
          <Button
            asChild
            className="mt-6 h-11 rounded-full bg-[#0071E3] px-6 text-white hover:bg-[#0077ED]"
          >
            <Link href="/">Explorar autos disponibles</Link>
          </Button>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
