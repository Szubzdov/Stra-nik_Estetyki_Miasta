import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { AuthProvider } from "@/lib/auth/context";

import "./globals.css";

/**
 * Konfiguracja fontu Inter — subsets tylko latin dla szybszego ładowania.
 * display: swap zapobiega FOIT (Flash of Invisible Text).
 */
const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Strażnik Estetyki Miasta",
  description:
    "System zarządzania incydentami miejskimi — zgłaszaj, analizuj i zarządzaj problemami w Twoim otoczeniu.",
  keywords: ["incydenty", "miasto", "bezpieczeństwo", "zgłoszenia"],
  authors: [{ name: "HexaTeam" }],
  robots: "noindex, nofollow", // Aplikacja wewnętrzna — nie indeksujemy
};

/**
 * Główny layout aplikacji — ciemny motyw zawsze aktywny.
 * Nie używamy prefers-color-scheme, bo aplikacja jest zawsze ciemna.
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pl" className={inter.variable}>
      <body className="bg-city-bg text-white antialiased min-h-screen">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
