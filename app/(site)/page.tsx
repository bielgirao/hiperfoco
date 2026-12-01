import type { Metadata } from "next";
import Link from "next/link";

import { jsonLd, RSS_ALTERNATE, websiteJsonLd } from "@/lib/seo";
import { FooterLinks } from "@/components/FooterLinks";
import { Markdown } from "@/components/Markdown";
import { getHomeContent } from "@/lib/content";
import { getPublishedPosts } from "@/lib/posts";
import { formatDate, readingMinutes } from "@/lib/text";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  alternates: { canonical: "/", types: RSS_ALTERNATE },
};

export default async function HomePage() {
  const [posts, home] = await Promise.all([getPublishedPosts(), getHomeContent()]);

  return (
    <div className="column">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(websiteJsonLd()) }} />
      <section className="intro">
        {home.label && <p className="label">{home.label}</p>}
        <h1>{home.title}</h1>
        {home.lead && (
          <div className="lead">
            <Markdown source={home.lead} />
          </div>
        )}
      </section>

      <div className="list-head">
        <span className="label">textos</span>
        <span className="label">{String(posts.length).padStart(2, "0")}</span>
      </div>

      {posts.length === 0 ? (
        <p className="empty">Nenhum texto publicado ainda. O primeiro está no forno.</p>
      ) : (
        <ol className="post-list">
          {posts.map((p) => (
            <li key={p.id}>
              <Link href={`/${p.slug}`} className="post-item">
                <span className="meta">
                  {formatDate(p.publishedAt!)} · {readingMinutes(p.content)} min
                </span>
                <span className="post-item-title">{p.title}</span>
                <span className="post-item-excerpt">{p.excerpt}</span>
                {p.tags.length > 0 && <span className="tags">{p.tags.map((t) => `#${t}`).join("  ")}</span>}
              </Link>
            </li>
          ))}
        </ol>
      )}

      <footer className="site-footer">
        <p className="footer-line">fim da lista. pode desfocar.</p>
        <FooterLinks />
      </footer>
    </div>
  );
}
