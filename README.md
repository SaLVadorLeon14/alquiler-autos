# AutoXpress

Marketplace de alquiler de autos entre personas en **Lima, Perú**, con precios claros en **soles (`S/`)** y un diseño minimalista inspirado en las aplicaciones de Apple.

---

## Propósito de la aplicación

**AutoXpress** conecta directamente a propietarios de vehículos en Lima con personas que necesitan alquilar un auto por días, sin intermediarios ni pasarelas de pago en línea.

- Los conductores pueden explorar autos disponibles por distrito, filtrar según sus necesidades, guardar favoritos en su navegador y enviar solicitudes de alquiler eligiendo sus fechas.
- Los propietarios pueden publicar su vehículo en un flujo guiado por pasos, subir fotografías desde su dispositivo y administrar tanto sus publicaciones como las solicitudes recibidas.

---

## Tecnologías utilizadas

- **[Next.js 16](https://nextjs.org/)** (App Router, Turbopack, Cache Components, Partial Prerendering y `proxy.ts` para gestión de sesión).
- **[React 19](https://react.dev/)** y **[TypeScript](https://www.typescriptlang.org/)**.
- **[Tailwind CSS](https://tailwindcss.com/)** con componentes accesibles basados en **Radix UI / shadcn/ui** e íconos de **[Lucide React](https://lucide.dev/)**.
- **[Supabase](https://supabase.com/)**:
  - **Auth (`@supabase/ssr` + `@supabase/supabase-js`)**: registro, inicio de sesión, recuperación de contraseña y manejo de sesión mediante cookies en servidor y cliente.
  - **Base de datos PostgreSQL + RLS**: almacenamiento y control de acceso por fila para `autos` y `solicitudes`.
  - **Storage**: bucket público `fotos-autos` organizado por carpeta de usuario (`<user_id>/...`).

---

## Funcionalidades principales

### 1. Inicio (`/`)
- Buscador instantáneo por **marca o modelo**.
- Filtros por **distrito de Lima**, **transmisión**, **cantidad mínima de asientos**, **precio máximo por día (S/)** y ordenamiento por fecha o tarifa.
- Botón de **Favoritos** en cada tarjeta y filtro rápido de **"Solo favoritos"** persistido localmente en el navegador (`localStorage`).

### 2. Detalle del auto (`/autos/[id]`)
- Galería interactiva con miniaturas, navegación entre imágenes y visor ampliado (lightbox).
- Ficha con marca, modelo, año, distrito en Lima, transmisión, asientos y descripción del propietario.
- Selector de fechas (`fecha_inicio` y `fecha_fin`) con cálculo automático de días y total estimado en `S/`.
- Botón **"Solicitar alquiler"** (requiere sesión iniciada; sin cobros en línea).

### 3. Publicar auto (`/publicar`)
- Ruta protegida para usuarios autenticados.
- Flujo guiado en **3 pasos**:
  1. **Fotos**: carga múltiple por arrastre o selector, vista previa, eliminación y elección de foto de portada.
  2. **Datos del auto**: marca, modelo, año, transmisión, asientos y descripción opcional.
  3. **Precio, distrito y confirmación**: tarifa diaria en `S/`, distrito de Lima y vista previa antes de publicar.
- Sube las imágenes al bucket `fotos-autos` dentro de la carpeta con el ID del usuario y guarda sus URLs públicas en `autos.fotos`.

### 4. Mis autos y solicitudes (`/mis-autos`)
- Panel autenticado con dos pestañas:
  - **Mis autos**: lista de vehículos publicados por el usuario, opción para eliminarlos y listado de solicitudes recibidas.
  - **Mis solicitudes**: historial de solicitudes de alquiler enviadas con fechas, días y monto total estimado en `S/`.

### 5. Autenticación en español (`/auth/*`)
- Inicio de sesión (`/auth/login`), registro con sesión inmediata (`/auth/sign-up`), recuperación (`/auth/forgot-password`) y actualización de contraseña (`/auth/update-password`).

---

## Estructura de datos en Supabase

- **`public.autos`**: `id`, `propietario_id`, `marca`, `modelo`, `anio`, `transmision`, `asientos`, `descripcion`, `precio_dia`, `distrito`, `fotos`, `creado_en`.
- **`public.solicitudes`**: `id`, `auto_id`, `cliente_id`, `fecha_inicio`, `fecha_fin`, `creado_en`.
- **Bucket `fotos-autos`**: público para lectura (`getPublicUrl`), con escritura restringida por RLS a la carpeta del usuario autenticado (`<user_id>/`).

---

## Ejecución local

1. Instala las dependencias:

   ```bash
   npm install
   ```

2. Configura tus variables de entorno en `.env.local` (este archivo está ignorado por Git):

   ```env
   NEXT_PUBLIC_SUPABASE_URL=tu_url_de_supabase
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=tu_clave_publica_de_supabase
   ```

3. Inicia el servidor de desarrollo:

   ```bash
   npm run dev
   ```

4. Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

### Scripts disponibles

- `npm run dev` — Inicia el servidor de desarrollo.
- `npm run build` — Genera la compilación de producción.
- `npm run start` — Ejecuta la aplicación compilada.
- `npm run lint` — Ejecuta ESLint sobre el código fuente.
