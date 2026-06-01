import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ReforsalProvider } from "@/lib/context";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "REFORSAL — Sistema Integral de Gestión",
  description:
    "Plataforma de gestión financiera, recaudación y cobranza del Ente de Recuperación de Fondos para el Fortalecimiento del Sistema de Salud de Mendoza.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
      <body className="min-h-screen">
        <ReforsalProvider>{children}</ReforsalProvider>
      </body>
    </html>
  );
}
