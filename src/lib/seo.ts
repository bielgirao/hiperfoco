import { siteUrl } from "@/lib/posts";

export const SITE = {
  name: "hiperfoco.blog",
  title: "hiperfoco.blog — notas de um dev com TDAH",
  description:
    "Blog de um desenvolvedor com TDAH: hiperfoco, foco, esquecimento, rotina e as gambiarras que funcionam na vida de quem programa.",
  author: { name: "Gabriel Girão", url: "https://girao.dev" },
  locale: "pt_BR",
  keywords: [
    "TDAH",
    "TDAH adulto",
    "hiperfoco",
    "desenvolvedor com TDAH",
    "programação e TDAH",
    "neurodivergência",
    "produtividade",
    "foco",
    "carreira em tecnologia",
  ],
};

export const RSS_ALTERNATE = { "application/rss+xml": [{ url: "/rss.xml", title: "hiperfoco.blog (RSS)" }] };

/** JSON-LD como string segura para <script type="application/ld+json"> */
export function jsonLd(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function websiteJsonLd() {
  const base = siteUrl();
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${base}/#website`,
        url: base,
        name: SITE.name,
        description: SITE.description,
        inLanguage: "pt-BR",
        publisher: { "@id": `${base}/#author` },
      },
      {
        "@type": "Person",
        "@id": `${base}/#author`,
        name: SITE.author.name,
        url: SITE.author.url,
        sameAs: [SITE.author.url],
      },
      {
        "@type": "Blog",
        "@id": `${base}/#blog`,
        url: base,
        name: SITE.name,
        inLanguage: "pt-BR",
        author: { "@id": `${base}/#author` },
      },
    ],
  };
}

export function postJsonLd(post: {
  slug: string;
  title: string;
  excerpt: string;
  tags: string[];
  publishedAt: Date;
  updatedAt: Date;
  words: number;
}) {
  const base = siteUrl();
  const url = `${base}/${post.slug}`;
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#post`,
    mainEntityOfPage: url,
    url,
    headline: post.title,
    description: post.excerpt,
    image: `${url}/opengraph-image`,
    datePublished: post.publishedAt.toISOString(),
    dateModified: post.updatedAt.toISOString(),
    inLanguage: "pt-BR",
    keywords: post.tags.join(", "),
    wordCount: post.words,
    author: { "@type": "Person", name: SITE.author.name, url: SITE.author.url },
    publisher: { "@type": "Person", name: SITE.author.name, url: SITE.author.url },
    isPartOf: { "@id": `${base}/#blog` },
  };
}
