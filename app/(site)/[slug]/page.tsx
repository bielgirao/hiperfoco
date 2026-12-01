import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { FooterLinks } from "@/components/FooterLinks";
import { Markdown } from "@/components/Markdown";
import { PostReader } from "@/components/PostReader";
import { getNextPost, getPublishedPost } from "@/lib/posts";
import { jsonLd, postJsonLd, RSS_ALTERNATE, SITE } from "@/lib/seo";
import { countWords, formatDate, readingMinutes } from "@/lib/text";

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedPost(slug);
  if (!post) return {};
  // A imagem vem do opengraph-image.tsx desta rota (título do texto sobre a arte do blog)
  return {
    title: post.title,
    description: post.excerpt,
    keywords: post.tags,
    alternates: { canonical: `/${post.slug}`, types: RSS_ALTERNATE },
    openGraph: {
      type: "article",
      url: `/${post.slug}`,
      title: post.title,
      description: post.excerpt,
      publishedTime: post.publishedAt?.toISOString(),
      modifiedTime: post.updatedAt.toISOString(),
      authors: [SITE.author.url],
      tags: post.tags,
    },
    twitter: { card: "summary_large_image", title: post.title, description: post.excerpt },
  };
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPublishedPost(slug);
  if (!post || !post.publishedAt) notFound();
  const next = await getNextPost(post.publishedAt);

  return (
    <article className="column post">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(
            postJsonLd({
              slug: post.slug,
              title: post.title,
              excerpt: post.excerpt,
              tags: post.tags,
              publishedAt: post.publishedAt,
              updatedAt: post.updatedAt,
              words: countWords(post.content),
            }),
          ),
        }}
      />
      <Link href="/" className="back label">
        ← textos
      </Link>
      <header className="post-head">
        <p className="label">
          <time dateTime={post.publishedAt.toISOString()}>{formatDate(post.publishedAt)}</time> ·{" "}
          {readingMinutes(post.content)} min de leitura
          {post.tags.length > 0 && <> · {post.tags.map((t) => `#${t}`).join(" ")}</>}
        </p>
        <h1>{post.title}</h1>
        <p className="dek">{post.excerpt}</p>
      </header>

      <PostReader>
        <Markdown source={post.content} />
      </PostReader>

      <footer className="post-foot">
        <p className="post-thanks">· · ·</p>
        {next && (
          <Link href={`/${next.slug}`} className="next-post">
            <span className="label">próximo →</span>
            <span className="next-title">{next.title}</span>
          </Link>
        )}
        <div className="site-footer">
          <FooterLinks />
        </div>
      </footer>
    </article>
  );
}
