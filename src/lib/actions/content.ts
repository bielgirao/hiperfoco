"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export type ContentState = { ok?: boolean; error?: string } | null;

const home = z.object({
  label: z.string().trim().max(80),
  title: z.string().trim().min(1, "O título não pode ficar vazio.").max(240),
  lead: z.string().trim().max(2000),
});

const about = z.object({
  label: z.string().trim().max(80),
  title: z.string().trim().min(1, "O título não pode ficar vazio.").max(240),
  body: z.string().trim().max(20000),
});

export async function saveHomeContent(_prev: ContentState, formData: FormData): Promise<ContentState> {
  await requireAdmin();
  const parsed = home.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  await prisma.siteContent.upsert({
    where: { key: "home" },
    create: { key: "home", value: parsed.data },
    update: { value: parsed.data },
  });
  revalidatePath("/");
  return { ok: true };
}

export async function saveAboutContent(_prev: ContentState, formData: FormData): Promise<ContentState> {
  await requireAdmin();
  const parsed = about.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  await prisma.siteContent.upsert({
    where: { key: "about" },
    create: { key: "about", value: parsed.data },
    update: { value: parsed.data },
  });
  revalidatePath("/sobre");
  return { ok: true };
}
