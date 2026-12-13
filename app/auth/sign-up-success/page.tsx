import Link from "next/link";
import { MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function SignUpSuccessPage() {
  return (
    <div className="rounded-3xl border border-[#E5E5EA] bg-white p-8 text-center shadow-sm">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#0071E3]/10 text-[#0071E3]">
        <MailCheck className="h-6 w-6" />
      </div>
      <h1 className="text-2xl font-semibold tracking-tight text-[#1D1D1F]">
        ¡Cuenta creada!
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-[#6E6E73]">
        Te enviamos un correo de confirmación. Abre el enlace en tu bandeja de
        entrada para activar tu cuenta y comenzar en AutoXpress.
      </p>
      <div className="mt-6 flex flex-col gap-2.5">
        <Button
          asChild
          className="h-11 w-full rounded-xl bg-[#0071E3] text-white hover:bg-[#0077ED]"
        >
          <Link href="/auth/login">Ir a iniciar sesión</Link>
        </Button>
        <Button
          asChild
          variant="ghost"
          className="h-10 w-full rounded-xl text-[#6E6E73]"
        >
          <Link href="/">Explorar autos</Link>
        </Button>
      </div>
    </div>
  );
}
