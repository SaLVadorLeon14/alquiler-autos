"use client";

import { useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { traducirErrorAuth } from "@/lib/auth-errors";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CheckCircle2 } from "lucide-react";

export function ForgotPasswordForm({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleForgotPassword = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const supabase = createClient();
    setIsLoading(true);
    setError(null);

    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        {
          redirectTo: `${window.location.origin}/auth/update-password`,
        },
      );
      if (resetError) throw resetError;
      setSuccess(true);
    } catch (err: unknown) {
      setError(traducirErrorAuth(err));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <div className="rounded-3xl border border-[#E5E5EA] bg-white p-7 shadow-sm sm:p-8">
        {success ? (
          <div className="space-y-4 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#0071E3]/10 text-[#0071E3]">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-[#1D1D1F]">
              Revisa tu correo
            </h1>
            <p className="text-sm text-[#6E6E73]">
              Si existe una cuenta asociada a <strong>{email}</strong>, recibirás
              un enlace para restablecer tu contraseña.
            </p>
            <Button
              asChild
              className="mt-2 h-11 w-full rounded-xl bg-[#0071E3] text-white hover:bg-[#0077ED]"
            >
              <Link href="/auth/login">Volver a iniciar sesión</Link>
            </Button>
          </div>
        ) : (
          <>
            <div className="mb-6 space-y-1.5">
              <h1 className="text-2xl font-semibold tracking-tight text-[#1D1D1F]">
                Recuperar contraseña
              </h1>
              <p className="text-sm text-[#6E6E73]">
                Ingresa tu correo y te enviaremos un enlace para crear una nueva
                contraseña.
              </p>
            </div>

            <form onSubmit={handleForgotPassword} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-[#1D1D1F]">
                  Correo electrónico
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="nombre@correo.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-11 rounded-xl border-[#D1D1D6] bg-[#FAFAFC] px-3.5 focus-visible:ring-[#0071E3]"
                />
              </div>

              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
                  {error}
                </div>
              )}

              <Button
                type="submit"
                disabled={isLoading}
                className="h-11 w-full rounded-xl bg-[#0071E3] text-sm font-medium text-white shadow-sm hover:bg-[#0077ED]"
              >
                {isLoading ? "Enviando..." : "Enviar enlace de recuperación"}
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-[#6E6E73]">
              ¿Recordaste tu contraseña?{" "}
              <Link
                href="/auth/login"
                className="font-medium text-[#0071E3] hover:underline"
              >
                Iniciar sesión
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
