import type { Metadata } from "next";
import { Orbitron, Fraunces, JetBrains_Mono } from "next/font/google";
import "./globals.css";

/**
 * Root Layout — Flynn.dude / Tech Zen
 * Per UI.md §3: Orbitron (Display), Fraunces (Serif), JetBrains Mono (Mono)
 * Per BRAND_VOICE.md: "Project Architect" title
 */

const orbitron = Orbitron({
  subsets: ["latin"],
  variable: "--font-orbitron",
  display: "swap",
  weight: ["400", "500", "600", "700", "800", "900"],
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
  weight: ["400", "700"],
  style: ["normal", "italic"],
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
  weight: ["300", "400", "700"],
});

export const metadata: Metadata = {
  title: "Project Architect — Antigravity IDE",
  description:
    "Single-player orchestration hub. Describe the problem, the Grid builds the solution.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${orbitron.variable} ${fraunces.variable} ${jetbrains.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
