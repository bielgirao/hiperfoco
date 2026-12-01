import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { FooterLinks } from "@/components/FooterLinks";
import { Markdown } from "@/components/Markdown";
import { PostReader } from "@/components/PostReader";
import { getNextPost, getPublishedPost } from "@/lib/posts";
import { formatDate, readingMinutes } from "@/lib/text";

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedPost(slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: { type: "article", title: post.title, description: post.excerpt, publishedTime: post.publishedAt?.toISOString() },
  };
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPublishedPost(slug);
  if (!post || !post.publishedAt) notFound();
  const next = await getNextPost(post.publishedAt);

  return (
    <article className="column post">
      <Link href="/" className="back label">
        ← textos
      </Link>
      <header className="post-head">
        <p className="label">
          {formatDate(post.publishedAt)} · {readingMinutes(post.content)} min de leitura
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
