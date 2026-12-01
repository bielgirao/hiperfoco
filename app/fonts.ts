import localFont from "next/font/local";

/*
 * Fontes servidas pelo próprio site (arquivos do @fontsource, latin, variáveis).
 * O next/font pré-carrega no <head> e cria uma fonte reserva com métricas ajustadas,
 * então o texto não "pula" quando a fonte de verdade chega.
 */
export const display = localFont({
  src: "../node_modules/@fontsource-variable/red-hat-display/files/red-hat-display-latin-wght-normal.woff2",
  weight: "300 900",
  variable: "--font-display",
  fallback: ["system-ui", "sans-serif"],
  adjustFontFallback: "Arial",
});

export const text = localFont({
  src: "../node_modules/@fontsource-variable/red-hat-text/files/red-hat-text-latin-wght-normal.woff2",
  weight: "300 700",
  variable: "--font-text",
  fallback: ["system-ui", "sans-serif"],
  adjustFontFallback: "Arial",
});

export const mono = localFont({
  src: "../node_modules/@fontsource-variable/red-hat-mono/files/red-hat-mono-latin-wght-normal.woff2",
  weight: "300 700",
  variable: "--font-mono",
  fallback: ["ui-monospace", "monospace"],
  adjustFontFallback: false,
});

export const serif = localFont({
  src: [
    { path: "../node_modules/@fontsource-variable/literata/files/literata-latin-wght-normal.woff2", style: "normal" },
    { path: "../node_modules/@fontsource-variable/literata/files/literata-latin-wght-italic.woff2", style: "italic" },
  ],
  weight: "200 900",
  variable: "--font-serif",
  fallback: ["Georgia", "serif"],
  adjustFontFallback: "Times New Roman",
});
