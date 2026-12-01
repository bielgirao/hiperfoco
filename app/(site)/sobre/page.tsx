import type { Metadata } from "next";

import { Markdown } from "@/components/Markdown";
import { getAboutContent } from "@/lib/content";
import { RSS_ALTERNATE } from "@/lib/seo";

export const metadata: Metadata = {
  title: "sobre",
  description: "Quem escreve o hiperfoco.blog: um dev que descobriu o TDAH depois de adulto e escreve pra organizar a cabeça.",
  alternates: { canonical: "/sobre", types: RSS_ALTERNATE },
  openGraph: { url: "/sobre", title: "sobre · hiperfoco.blog" },
};
export const dynamic = "force-dynamic";

export default async function SobrePage() {
  const about = await getAboutContent();
  return (
    <div className="column page">
      {about.label && <p className="label">{about.label}</p>}
      <h1>{about.title}</h1>
      <div className="prose">
        <Markdown source={about.body} />
      </div>
    </div>
  );
}
