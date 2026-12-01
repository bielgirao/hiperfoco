import Link from "next/link";

import { prisma } from "@/lib/prisma";
import { formatDate, readingMinutes } from "@/lib/text";

export const dynamic = "force-dynamic";

export default async function AdminHome() {
  const posts = await prisma.post.findMany({ orderBy: [{ status: "asc" }, { updatedAt: "desc" }] });
  const now = new Date();

  return (
    <div className="admin-list">
      <div className="admin-list-head">
        <div>
          <p className="label">textos</p>
          <h1>{posts.length === 0 ? "Nenhum texto ainda" : `${posts.length} ${posts.length === 1 ? "texto" : "textos"}`}</h1>
        </div>
        <Link href="/admin/posts/novo" className="btn btn-primary">
          + novo texto
        </Link>
      </div>

      <ul className="admin-posts">
        {posts.map((p) => {
          const scheduled = p.status === "published" && p.publishedAt && p.publishedAt > now;
          const state = p.status === "draft" ? "rascunho" : scheduled ? "agendado" : "publicado";
          return (
            <li key={p.id}>
              <Link href={`/admin/posts/${p.id}`}>
                <span className={`status status-${state}`}>{state}</span>
                <span className="admin-post-title">{p.title}</span>
                <span className="mono-xs">
                  {p.publishedAt ? formatDate(p.publishedAt) : `editado ${formatDate(p.updatedAt)}`} ·{" "}
                  {readingMinutes(p.content)} min
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
