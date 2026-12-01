import type { Metadata, Viewport } from "next";

import { siteUrl } from "@/lib/posts";
import { RSS_ALTERNATE, SITE } from "@/lib/seo";
import { display, mono, serif, text } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: SITE.title, template: "%s · hiperfoco.blog" },
  description: SITE.description,
  applicationName: SITE.name,
  authors: [{ name: SITE.author.name, url: SITE.author.url }],
  creator: SITE.author.name,
  keywords: SITE.keywords,
  // Canonical fica em cada página (o `alternates` de uma página substitui o daqui)
  alternates: { types: RSS_ALTERNATE },
  openGraph: {
    type: "website",
    siteName: SITE.name,
    locale: SITE.locale,
    title: SITE.title,
    description: SITE.description,
    url: "/",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "hiper[foco].blog — notas de um dev com TDAH" }],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE.title,
    description: SITE.description,
    images: ["/og.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = { themeColor: "#0f0f0e", colorScheme: "dark" };

/**
 * Entrada calma: a página fica invisível até as fontes chegarem (no máximo ~1,2 s),
 * depois aparece num fade. Se passar de ~350 ms, os cantos de foco pulsam no centro.
 * Sem JS a classe nunca é colocada, então nada fica escondido.
 */
const BOOT = `(function(){var d=document.documentElement;d.classList.add("is-booting");var done=false;function show(){if(done)return;done=true;d.classList.remove("is-booting");d.classList.add("is-ready")}setTimeout(show,1200);function wait(){requestAnimationFrame(function(){if(document.fonts&&document.fonts.ready){document.fonts.ready.then(show)}else{show()}})}if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",wait)}else{wait()}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="pt-BR"
      className={`${display.variable} ${text.variable} ${mono.variable} ${serif.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
