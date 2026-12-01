import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { siteUrl } from "@/lib/posts";

const cell = (v: string) => `"${v.replace(/"/g, '""')}"`;

/** Inscritos ativos em CSV, com o link de descadastro pronto pra usar no envio. */
export async function GET() {
  const session = await auth();
  if (!session?.user) return new Response("Não autorizado.", { status: 401 });

  const subs = await prisma.subscriber.findMany({ where: { unsubscribedAt: null }, orderBy: { createdAt: "asc" } });
  const base = siteUrl();
  const rows = [
    ["email", "nome", "inscrito_em", "consentimento_em", "link_sair"],
    ...subs.map((s) => [
      s.email,
      s.name ?? "",
      s.createdAt.toISOString(),
      s.consentAt.toISOString(),
      `${base}/newsletter/sair?t=${s.token}`,
    ]),
  ];
  const csv = rows.map((r) => r.map(cell).join(",")).join("\n");

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="hiperfoco-newsletter.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
