"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/text";

export type PostFormState = { error?: string; fieldErrors?: Record<string, string> } | null;

const schema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(1, "Dê um título."),
  slug: z.string().trim().optional(),
  excerpt: z.string().trim().min(1, "Escreva a linha de apoio."),
  content: z.string().min(1, "O texto está vazio."),
  tags: z.string().optional(),
  status: z.enum(["draft", "published"]),
  publishedAt: z.string().optional(),
});

export async function savePost(_prev: PostFormState, formData: FormData): Promise<PostFormState> {
  await requireAdmin();

  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
    return { fieldErrors };
  }
  const d = parsed.data;

  const slug = slugify(d.slug || d.title);
  if (!slug) return { fieldErrors: { slug: "Slug inválido." } };

  const clash = await prisma.post.findFirst({ where: { slug, NOT: d.id ? { id: d.id } : undefined } });
  if (clash) return { fieldErrors: { slug: "Já existe um texto com esse slug." } };

  const tags = (d.tags ?? "")
    .split(",")
    .map((t) => t.trim().replace(/^#/, "").toLowerCase())
    .filter(Boolean);

  // Data informada vale; publicar sem data usa agora; rascunho mantém o que tinha.
  let publishedAt: Date | null = d.publishedAt ? new Date(d.publishedAt) : null;
  if (publishedAt && Number.isNaN(publishedAt.getTime())) return { fieldErrors: { publishedAt: "Data inválida." } };
  if (!publishedAt && d.status === "published") publishedAt = new Date();

  const data = { title: d.title, slug, excerpt: d.excerpt, content: d.content, tags, status: d.status, publishedAt };

  const previous = d.id ? await prisma.post.findUnique({ where: { id: d.id }, select: { slug: true } }) : null;
  const post = d.id ? await prisma.post.update({ where: { id: d.id }, data }) : await prisma.post.create({ data });

  revalidatePath("/");
  revalidatePath(`/${post.slug}`);
  if (previous && previous.slug !== post.slug) revalidatePath(`/${previous.slug}`);
  revalidatePath("/rss.xml");
  revalidatePath("/admin");

  redirect(`/admin/posts/${post.id}?salvo=1`);
}

export async function deletePost(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const post = await prisma.post.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath(`/${post.slug}`);
  revalidatePath("/admin");
  redirect("/admin");
}
