import type { Metadata } from "next";

import { Markdown } from "@/components/Markdown";
import { getAboutContent } from "@/lib/content";

export const metadata: Metadata = { title: "sobre" };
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
