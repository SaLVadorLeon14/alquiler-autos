import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-black/[0.06] bg-white">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-8 text-sm text-[#6E6E73] sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="font-semibold text-[#1D1D1F]">AutoXpress</span>
          <span>·</span>
          <span>Alquiler de autos entre personas en Lima, Perú</span>
          <span>·</span>
          <span>Precios en soles (S/)</span>
        </div>
        <div className="flex items-center gap-5">
          <Link href="/" className="transition hover:text-[#1D1D1F]">
            Explorar autos
          </Link>
          <Link href="/publicar" className="transition hover:text-[#1D1D1F]">
            Publicar auto
          </Link>
          <Link href="/mis-autos" className="transition hover:text-[#1D1D1F]">
            Mis autos
          </Link>
        </div>
      </div>
    </footer>
  );
}
