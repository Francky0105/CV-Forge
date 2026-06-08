import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import Providers from "./providers";

const manrope = localFont({
  variable: "--font-manrope", display: "swap",
  src: [
    { path: "./fonts/manrope-400.woff2", weight: "400" },
    { path: "./fonts/manrope-500.woff2", weight: "500" },
    { path: "./fonts/manrope-600.woff2", weight: "600" },
    { path: "./fonts/manrope-700.woff2", weight: "700" },
    { path: "./fonts/manrope-800.woff2", weight: "800" },
  ],
});
const fraunces = localFont({
  variable: "--font-fraunces", display: "swap",
  src: [
    { path: "./fonts/fraunces-600.woff2", weight: "600" },
    { path: "./fonts/fraunces-700.woff2", weight: "700" },
  ],
});
const sora = localFont({
  variable: "--font-sora", display: "swap",
  src: [
    { path: "./fonts/sora-600.woff2", weight: "600" },
    { path: "./fonts/sora-700.woff2", weight: "700" },
  ],
});

export const metadata: Metadata = {
  title: "CVForge — Générateur de CV à fort impact",
  description: "Créez, personnalisez et gérez des CV au design soigné.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${manrope.variable} ${fraunces.variable} ${sora.variable}`}>
      <body><Providers>{children}</Providers></body>
    </html>
  );
}
