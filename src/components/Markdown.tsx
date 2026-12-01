import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { rehypeHiperfoco } from "@/lib/rehype-hiperfoco";

const AUDIO_EXT = /\.(mp3|m4a|ogg|wav|webm)(\?.*)?$/i;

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
        // `![legenda](arquivo.mp3)` vira um player de áudio; o resto, imagem
        img: ({ src, alt }) => {
          const url = typeof src === "string" ? src : undefined;
          if (url && AUDIO_EXT.test(url)) {
            return (
              <span className="audio-embed">
                <audio controls preload="none" src={url} />
                {alt && <span className="audio-caption">{alt}</span>}
              </span>
            );
          }
          // eslint-disable-next-line @next/next/no-img-element
          return <img src={url} alt={alt ?? ""} loading="lazy" decoding="async" />;
        },
      }}
    >
      {source}
    </ReactMarkdown>
  );
}
