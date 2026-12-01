import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { rehypeHiperfoco } from "@/lib/rehype-hiperfoco";

/** Renderiza o conteúdo de um texto. Usado no site (server) e no preview do admin (client). */
export function Markdown({ source }: { source: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[rehypeHiperfoco]}
      components={{
        a: ({ href, children }) => {
          const external = href?.startsWith("http");
          return (
            <a href={href} {...(external ? { target: "_blank", rel: "noreferrer" } : {})}>
              {children}
            </a>
          );
        },
        // eslint-disable-next-line @next/next/no-img-element
        img: ({ src, alt }) => <img src={typeof src === "string" ? src : undefined} alt={alt ?? ""} loading="lazy" />,
      }}
    >
      {source}
    </ReactMarkdown>
  );
}
