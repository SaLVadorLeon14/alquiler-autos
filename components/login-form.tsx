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

export function LoginForm({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();

  const nextUrl = sanitizarRutaSiguiente(searchParams.get("next"));

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const supabase = createClient();
    setIsLoading(true);
    setError(null);

    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (signInError) throw signInError;
      router.push(nextUrl);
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
            Iniciar sesión
          </h1>
          <p className="text-sm text-[#6E6E73]">
            Ingresa con tu cuenta de AutoXpress para publicar o solicitar un auto.
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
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
            <div className="flex items-center justify-between">
              <Label htmlFor="password" className="text-[#1D1D1F]">
                Contraseña
              </Label>
              <Link
                href="/auth/forgot-password"
                className="text-xs font-medium text-[#0071E3] hover:underline"
              >
                ¿Olvidaste tu contraseña?
              </Link>
            </div>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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
            {isLoading ? "Ingresando..." : "Iniciar sesión"}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-[#6E6E73]">
          ¿Aún no tienes cuenta?{" "}
          <Link
            href={
              nextUrl !== "/"
                ? `/auth/sign-up?next=${encodeURIComponent(nextUrl)}`
                : "/auth/sign-up"
            }
            className="font-medium text-[#0071E3] hover:underline"
          >
            Regístrate gratis
          </Link>
        </p>
      </div>
    </div>
  );
}
