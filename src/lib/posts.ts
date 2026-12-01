import { cache } from "react";

import { prisma } from "@/lib/prisma";

export const getPublishedPosts = cache(() =>
  prisma.post.findMany({
    where: { status: "published", publishedAt: { lte: new Date() } },
    orderBy: { publishedAt: "desc" },
  }),
);

export const getPublishedPost = cache((slug: string) =>
  prisma.post.findFirst({
    where: { slug, status: "published", publishedAt: { lte: new Date() } },
  }),
);

export async function getNextPost(publishedAt: Date) {
  // "Próximo" = o texto publicado logo antes deste (quem leu um, lê o anterior)
  return prisma.post.findFirst({
    where: { status: "published", publishedAt: { lt: publishedAt } },
    orderBy: { publishedAt: "desc" },
    select: { slug: true, title: true },
  });
}

export function siteUrl() {
  return (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
}
