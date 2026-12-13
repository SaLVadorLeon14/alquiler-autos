import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const defaultUrl = process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(defaultUrl),
  title: {
    default: "AutoXpress — Alquiler de autos entre personas en Lima",
    template: "%s | AutoXpress",
  },
  description:
    "Alquila autos directamente de propietarios en Lima, Perú. Precios claros en soles, reserva rápida y sin intermediarios.",
};

const geistSans = Geist({
  variable: "--font-geist-sans",
  display: "swap",
  subsets: ["latin"],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className={`${geistSans.className} min-h-screen bg-[#F5F5F7] text-[#1D1D1F]`}>
        {children}
      </body>
    </html>
  );
}
