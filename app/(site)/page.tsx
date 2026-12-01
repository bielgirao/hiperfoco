import Link from "next/link";

import { FooterLinks } from "@/components/FooterLinks";
import { getPublishedPosts } from "@/lib/posts";
import { formatDate, readingMinutes } from "@/lib/text";

export const revalidate = 60;

export default async function HomePage() {
  const posts = await getPublishedPosts();

  return (
    <div className="column">
      <section className="intro">
        <p className="label">oi, eu sou o Gabriel</p>
        <h1>O mundo some. Sobra só o problema. Escrevo sobre o que acontece antes e depois disso.</h1>
        <p className="lead">
          Sou dev e tenho TDAH. O hiperfoco já me fez entregar projetos impossíveis e esquecer de almoçar por três
          dias. Aqui escrevo sobre foco, esquecimento, rotina e as gambiarras que funcionam pra mim — devagar, sem
          pressa de terminar.
        </p>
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
