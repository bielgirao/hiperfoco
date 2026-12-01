import type { MetadataRoute } from "next";

import { getPublishedPosts, siteUrl } from "@/lib/posts";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const posts = await getPublishedPosts();
  return [
    { url: base, changeFrequency: "weekly" },
    { url: `${base}/sobre` },
    ...posts.map((p) => ({ url: `${base}/${p.slug}`, lastModified: p.updatedAt })),
  ];
}
