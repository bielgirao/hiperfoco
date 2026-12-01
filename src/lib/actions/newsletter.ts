"use server";

import { z } from "zod";

import { prisma } from "@/lib/prisma";

export type SubscribeState =
  | { ok: true; name: string | null }
  | { ok: false; error?: string; fieldErrors?: Partial<Record<"email" | "consent", string>> }
  | null;

const schema = z.object({
  name: z.string().trim().max(80).optional(),
  email: z.string().trim().toLowerCase().email("Esse e-mail não parece certo."),
  consent: z.literal("on", { message: "Marque a caixa pra confirmar." }),
  website: z.string().max(0).optional(), // honeypot: gente de verdade não preenche
});

export async function subscribe(_prev: SubscribeState, formData: FormData): Promise<SubscribeState> {
  const parsed = schema.safeParse({
    name: formData.get("name") || undefined,
    email: formData.get("email") ?? "",
    consent: formData.get("consent") ?? "",
    website: formData.get("website") || undefined,
  });

  if (!parsed.success) {
    // Bot caiu no honeypot: finge que deu certo e não grava nada
    if (parsed.error.issues.some((i) => i.path[0] === "website")) return { ok: true, name: null };
    const fieldErrors: Partial<Record<"email" | "consent", string>> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if (key === "email" || key === "consent") fieldErrors[key] ??= issue.message;
    }
    return { ok: false, fieldErrors };
  }

  const { email, name } = parsed.data;
  try {
    // Mesma resposta pra quem já estava inscrito: não revela quem está na lista
    await prisma.subscriber.upsert({
      where: { email },
      create: { email, name: name || null, consentAt: new Date() },
      update: { unsubscribedAt: null, consentAt: new Date(), ...(name ? { name } : {}) },
    });
  } catch {
    return { ok: false, error: "Não consegui salvar agora. Tenta de novo daqui a pouco?" };
  }
  return { ok: true, name: name || null };
}
