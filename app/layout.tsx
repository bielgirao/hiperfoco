import type { Metadata, Viewport } from "next";

// Fontes empacotadas pelo npm (@fontsource): o build não depende de baixar nada do Google
import "@fontsource-variable/red-hat-display";
import "@fontsource-variable/red-hat-text";
import "@fontsource-variable/red-hat-mono";
import "@fontsource-variable/literata";
import "@fontsource-variable/literata/wght-italic.css";

import { siteUrl } from "@/lib/posts";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: "hiperfoco.blog", template: "%s · hiperfoco.blog" },
  description: "Notas de um dev com TDAH: foco, esquecimento, hiperfoco e as gambiarras que funcionam.",
  alternates: { types: { "application/rss+xml": "/rss.xml" } },
  openGraph: { siteName: "hiperfoco.blog", locale: "pt_BR", type: "website" },
};

export const viewport: Viewport = { themeColor: "#0f0f0e", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
