import type { Metadata, Viewport } from "next";
import { Literata, Red_Hat_Display, Red_Hat_Mono, Red_Hat_Text } from "next/font/google";

import { siteUrl } from "@/lib/posts";
import "./globals.css";

const display = Red_Hat_Display({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-display" });
const text = Red_Hat_Text({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-text" });
const mono = Red_Hat_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-mono" });
const serif = Literata({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-serif" });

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
    <html lang="pt-BR" className={`${display.variable} ${text.variable} ${mono.variable} ${serif.variable}`}>
      <body>{children}</body>
    </html>
  );
}
