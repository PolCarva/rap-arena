import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RapArena AI - Batallas de freestyle con jurado IA",
  description: "Batallas de rap online 1v1 con matchmaking por ELO, bases en vivo y veredicto IA."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
