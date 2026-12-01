import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

import { getPublishedPost } from "@/lib/posts";
import { formatDate, readingMinutes } from "@/lib/text";

export const runtime = "nodejs";
export const alt = "hiperfoco.blog";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const fontFile = (pkg: string, file: string) =>
  readFile(path.join(process.cwd(), "node_modules", "@fontsource", pkg, "files", file));

/** Imagem de compartilhamento de cada texto: a arte desfocada do blog + o título em foco. */
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [post, bg, display, mono] = await Promise.all([
    getPublishedPost(slug),
    readFile(path.join(process.cwd(), "public", "og-bg.png")),
    fontFile("red-hat-display", "red-hat-display-latin-600-normal.woff"),
    fontFile("red-hat-mono", "red-hat-mono-latin-400-normal.woff"),
  ]);

  const title = post?.title ?? "hiperfoco.blog";
  const meta = post?.publishedAt
    ? `${formatDate(post.publishedAt)} · ${readingMinutes(post.content)} min de leitura`
    : "notas de um dev com TDAH";
  const titleSize = title.length > 70 ? 54 : title.length > 40 ? 64 : 76;
  const corner = (pos: Record<string, number>, border: Record<string, string>) => (
    <div style={{ position: "absolute", width: 34, height: 34, ...pos, ...border }} />
  );
  const sage = "4px solid #9bc49b";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          backgroundColor: "#0b0b0a",
          backgroundImage: `url(data:image/png;base64,${bg.toString("base64")})`,
          backgroundSize: "1200px 630px",
          fontFamily: "Red Hat Mono",
        }}
      >
        {/* Wordmark */}
        <div style={{ position: "absolute", top: 56, left: 72, display: "flex", alignItems: "center", fontSize: 30 }}>
          <span style={{ color: "#a3a19a" }}>hiper</span>
          <span style={{ color: "#ecebe7", margin: "0 6px" }}>foco</span>
          <span style={{ color: "#6f6d67" }}>.blog</span>
        </div>

        {/* Título enquadrado pelos cantos de foco */}
        <div
          style={{
            position: "absolute",
            left: 72,
            right: 72,
            top: 150,
            bottom: 120,
            display: "flex",
            alignItems: "center",
            padding: "28px 44px",
          }}
        >
          {corner({ top: 0, left: 0 }, { borderTop: sage, borderLeft: sage })}
          {corner({ top: 0, right: 0 }, { borderTop: sage, borderRight: sage })}
          {corner({ bottom: 0, left: 0 }, { borderBottom: sage, borderLeft: sage })}
          {corner({ bottom: 0, right: 0 }, { borderBottom: sage, borderRight: sage })}
          <div
            style={{
              fontFamily: "Red Hat Display",
              fontSize: titleSize,
              lineHeight: 1.12,
              letterSpacing: "-0.02em",
              color: "#ecebe7",
              display: "flex",
            }}
          >
            {title}
          </div>
        </div>

        <div style={{ position: "absolute", left: 72, bottom: 56, fontSize: 24, color: "#a3a19a", letterSpacing: "0.04em" }}>
          {meta}
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Red Hat Display", data: display, weight: 600, style: "normal" },
        { name: "Red Hat Mono", data: mono, weight: 400, style: "normal" },
      ],
    },
  );
}
