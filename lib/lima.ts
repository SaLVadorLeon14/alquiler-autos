export const DISTRITOS_LIMA = [
  "Miraflores",
  "San Isidro",
  "Barranco",
  "Santiago de Surco",
  "La Molina",
  "San Borja",
  "Magdalena del Mar",
  "Jesús María",
  "Lince",
  "Pueblo Libre",
  "San Miguel",
  "Chorrillos",
  "Surquillo",
  "Cercado de Lima",
  "Los Olivos",
  "San Martín de Porres",
  "San Juan de Lurigancho",
  "Ate",
  "La Victoria",
  "San Luis",
  "Breña",
  "Rímac",
  "Chaclacayo",
  "Lurín",
  "Punta Hermosa",
] as const;

export const TRANSMISIONES = ["Automático", "Mecánico"] as const;

export const OPCIONES_ASIENTOS = [2, 4, 5, 7, 8] as const;

/**
 * Formatea un monto numérico en soles peruanos (S/).
 */
export function formatSoles(monto: number, conDecimales = false): string {
  const valor = Number(monto) || 0;
  return `S/ ${valor.toLocaleString("es-PE", {
    minimumFractionDigits: conDecimales ? 2 : valor % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

/**
 * Calcula la cantidad de días inclusivos entre fecha_inicio y fecha_fin (YYYY-MM-DD).
 * Retorna 0 si las fechas son inválidas o fecha_fin < fecha_inicio.
 */
export function calcularDiasAlquiler(fechaInicio: string, fechaFin: string): number {
  if (!fechaInicio || !fechaFin) return 0;
  const [y1, m1, d1] = fechaInicio.split("-").map(Number);
  const [y2, m2, d2] = fechaFin.split("-").map(Number);
  if (!y1 || !m1 || !d1 || !y2 || !m2 || !d2) return 0;

  const inicio = Date.UTC(y1, m1 - 1, d1);
  const fin = Date.UTC(y2, m2 - 1, d2);
  if (fin < inicio) return 0;

  const diffDias = Math.round((fin - inicio) / (1000 * 60 * 60 * 24));
  return diffDias + 1;
}

/**
 * Devuelve la fecha local de hoy en formato YYYY-MM-DD (zona Lima).
 */
export function getHoyLimaISO(): string {
  const now = new Date();
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Lima",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return formatter.format(now);
}

/**
 * Formatea una fecha YYYY-MM-DD o ISO en español corto (ej. "12 dic 2026").
 */
export function formatFechaCorta(fecha: string): string {
  if (!fecha) return "";
  const soloFecha = fecha.slice(0, 10);
  const [y, m, d] = soloFecha.split("-").map(Number);
  if (!y || !m || !d) return fecha;
  const date = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return new Intl.DateTimeFormat("es-PE", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}
