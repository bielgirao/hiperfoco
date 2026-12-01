import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "sair da newsletter", robots: { index: false } };
export const dynamic = "force-dynamic";

async function confirmUnsubscribe(formData: FormData) {
  "use server";
  const token = String(formData.get("t") ?? "");
  const sub = token ? await prisma.subscriber.findUnique({ where: { token } }) : null;
  if (sub && !sub.unsubscribedAt) {
    await prisma.subscriber.update({ where: { id: sub.id }, data: { unsubscribedAt: new Date() } });
  }
  redirect(`/newsletter/sair?t=${encodeURIComponent(token)}`);
}

/**
 * Link de descadastro dos e-mails: /newsletter/sair?t=<token>.
 * Só abrir o link não descadastra (antivírus de e-mail abrem links sozinhos);
 * a pessoa confirma num botão.
 */
export default async function UnsubscribePage({ searchParams }: { searchParams: Promise<{ t?: string }> }) {
  const { t } = await searchParams;
  const sub = t ? await prisma.subscriber.findUnique({ where: { token: t } }) : null;

  return (
    <div className="column page">
      <p className="label">newsletter</p>
      {!sub ? (
        <>
          <h1>Link inválido ou expirado.</h1>
          <p className="lead">Se você quer sair da newsletter, use o link do último e-mail que recebeu.</p>
        </>
      ) : sub.unsubscribedAt ? (
        <>
          <h1>Pronto, você saiu da lista.</h1>
          <p className="lead">Não vai chegar mais nenhum e-mail. Os textos continuam aqui, quando quiser.</p>
        </>
      ) : (
        <>
          <h1>Sair da newsletter?</h1>
          <p className="lead">Você para de receber os textos novos em {sub.email}. Sem ressentimentos.</p>
          <form action={confirmUnsubscribe}>
            <input type="hidden" name="t" value={t} />
            <button type="submit" className="nl-submit">
              sair da lista
            </button>
          </form>
        </>
      )}
      <p>
        <Link href="/" className="label">
          ← voltar pros textos
        </Link>
      </p>
    </div>
  );
}
