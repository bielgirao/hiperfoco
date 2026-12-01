"use server";

import bcrypt from "bcryptjs";
import { z } from "zod";

import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export type PasswordState = { ok?: boolean; error?: string } | null;

const schema = z
  .object({
    current: z.string().min(1, "Digite a senha atual."),
    next: z.string().min(10, "A nova senha precisa ter pelo menos 10 caracteres."),
    confirm: z.string(),
  })
  .refine((d) => d.next === d.confirm, { message: "A confirmação não bate com a nova senha.", path: ["confirm"] });

export async function changePassword(_prev: PasswordState, formData: FormData): Promise<PasswordState> {
  const session = await requireAdmin();
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Dados inválidos." };

  const email = session.user?.email;
  const user = email ? await prisma.user.findUnique({ where: { email } }) : null;
  if (!user) return { error: "Usuário não encontrado." };
  if (!(await bcrypt.compare(parsed.data.current, user.passwordHash))) return { error: "Senha atual incorreta." };

  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: await bcrypt.hash(parsed.data.next, 12) },
  });
  return { ok: true };
}
