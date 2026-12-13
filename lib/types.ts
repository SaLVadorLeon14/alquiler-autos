export interface Auto {
  id: string;
  propietario_id: string;
  marca: string;
  modelo: string;
  anio: number;
  transmision: string | null;
  asientos: number | null;
  descripcion: string | null;
  precio_dia: number;
  distrito: string;
  fotos: string[];
  creado_en: string;
}

export interface Solicitud {
  id: string;
  auto_id: string;
  cliente_id: string;
  fecha_inicio: string;
  fecha_fin: string;
  creado_en: string;
}

export interface SolicitudConAuto extends Solicitud {
  autos: Pick<
    Auto,
    "id" | "marca" | "modelo" | "anio" | "distrito" | "precio_dia" | "fotos" | "propietario_id"
  > | null;
}
