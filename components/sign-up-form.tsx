"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { sanitizarRutaSiguiente, traducirErrorAuth } from "@/lib/auth-errors";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function SignUpForm({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();

  const nextUrl = sanitizarRutaSiguiente(searchParams.get("next"));

  const handleSignUp = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const supabase = createClient();
    setIsLoading(true);
    setError(null);

    if (password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres.");
      setIsLoading(false);
      return;
    }

    if (password !== repeatPassword) {
      setError("Las contraseñas no coinciden.");
      setIsLoading(false);
      return;
    }

    try {
      const cleanEmail = email.trim();
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
      });
      if (signUpError) throw signUpError;

      if (!data.session) {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (signInError) throw signInError;
      }

      router.push("/");
      router.refresh();
    } catch (err: unknown) {
      setError(traducirErrorAuth(err));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <div className="rounded-3xl border border-[#E5E5EA] bg-white p-7 shadow-sm sm:p-8">
        <div className="mb-6 space-y-1.5">
          <h1 className="text-2xl font-semibold tracking-tight text-[#1D1D1F]">
            Crear cuenta
          </h1>
          <p className="text-sm text-[#6E6E73]">
            Únete a AutoXpress para alquilar o publicar tu auto en Lima.
          </p>
        </div>

        <form onSubmit={handleSignUp} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="email" className="text-[#1D1D1F]">
              Correo electrónico
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="nombre@correo.com"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-11 rounded-xl border-[#D1D1D6] bg-[#FAFAFC] px-3.5 focus-visible:ring-[#0071E3]"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="text-[#1D1D1F]">
              Contraseña
            </Label>
            <Input
              id="password"
              type="password"
              placeholder="Mínimo 6 caracteres"
              autoComplete="new-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-11 rounded-xl border-[#D1D1D6] bg-[#FAFAFC] px-3.5 focus-visible:ring-[#0071E3]"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="repeat-password" className="text-[#1D1D1F]">
              Confirmar contraseña
            </Label>
            <Input
              id="repeat-password"
              type="password"
              placeholder="Repite tu contraseña"
              autoComplete="new-password"
              required
              value={repeatPassword}
              onChange={(e) => setRepeatPassword(e.target.value)}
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
            {isLoading ? "Creando cuenta..." : "Crear cuenta"}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-[#6E6E73]">
          ¿Ya tienes una cuenta?{" "}
          <Link
            href={
              nextUrl !== "/"
                ? `/auth/login?next=${encodeURIComponent(nextUrl)}`
                : "/auth/login"
            }
            className="font-medium text-[#0071E3] hover:underline"
          >
            Inicia sesión
          </Link>
        </p>
      </div>
    </div>
  );
}
