import { getPublishedPosts, siteUrl } from "@/lib/posts";

export const dynamic = "force-dynamic";

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export async function GET() {
  const base = siteUrl();
  const posts = await getPublishedPosts();
  const items = posts
    .map(
      (p) => `<item>
  <title>${esc(p.title)}</title>
  <link>${base}/${p.slug}</link>
  <guid>${base}/${p.slug}</guid>
  <pubDate>${p.publishedAt!.toUTCString()}</pubDate>
  <description>${esc(p.excerpt)}</description>
</item>`,
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
<channel>
  <title>hiperfoco.blog</title>
  <link>${base}</link>
  <description>Notas de um dev com TDAH.</description>
  <language>pt-BR</language>
${items}
</channel>
</rss>`;

  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
