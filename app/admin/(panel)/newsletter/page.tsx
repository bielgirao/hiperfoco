import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/text";

export const dynamic = "force-dynamic";

export default async function AdminNewsletter() {
  const subs = await prisma.subscriber.findMany({ orderBy: { createdAt: "desc" } });
  const active = subs.filter((s) => !s.unsubscribedAt);

  return (
    <div className="admin-list">
      <div className="admin-list-head">
        <div>
          <p className="label">newsletter</p>
          <h1>
            {active.length} {active.length === 1 ? "pessoa inscrita" : "pessoas inscritas"}
          </h1>
        </div>
        <a href="/api/admin/newsletter.csv" className="btn">
          exportar csv
        </a>
      </div>

      {subs.length === 0 ? (
        <p className="admin-empty">Ninguém ainda. O link “newsletter” fica no rodapé do site.</p>
      ) : (
        <ul className="admin-posts admin-subs">
          {subs.map((s) => (
            <li key={s.id}>
              <div>
                <span className={`status ${s.unsubscribedAt ? "status-rascunho" : "status-publicado"}`}>
                  {s.unsubscribedAt ? "saiu" : "ativo"}
                </span>
                <span className="admin-post-title">{s.email}</span>
                <span className="mono-xs">
                  {s.name ? `${s.name} · ` : ""}desde {formatDate(s.createdAt)}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
