export function traducirErrorAuth(error: unknown): string {
  const message =
    error instanceof Error ? error.message : typeof error === "string" ? error : "";
  const lower = message.toLowerCase();

  if (lower.includes("invalid login credentials")) {
    return "Correo o contraseña incorrectos.";
  }
  if (lower.includes("email not confirmed")) {
    return "Aún no confirmaste tu correo. Revisa tu bandeja de entrada.";
  }
  if (lower.includes("user already registered")) {
    return "Este correo electrónico ya está registrado.";
  }
  if (lower.includes("password should be at least")) {
    return "La contraseña debe tener al menos 6 caracteres.";
  }
  if (lower.includes("rate limit") || lower.includes("too many requests")) {
    return "Demasiados intentos. Espera un momento e inténtalo de nuevo.";
  }
  if (lower.includes("invalid email")) {
    return "Ingresa un correo electrónico válido.";
  }
  if (lower.includes("same_password") || lower.includes("should be different")) {
    return "La nueva contraseña debe ser distinta a la anterior.";
  }

  return message || "Ocurrió un error inesperado. Inténtalo nuevamente.";
}

export function sanitizarRutaSiguiente(nextParam: string | null | undefined): string {
  if (!nextParam) return "/";
  if (nextParam.startsWith("/") && !nextParam.startsWith("//")) {
    return nextParam;
  }
  return "/";
}
