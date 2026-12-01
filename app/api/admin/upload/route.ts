import { NextResponse } from "next/server";

import { auth } from "@/lib/auth";
import { buildObjectKey, storageConfigured, uploadObject } from "@/lib/storage";

const MAX_BYTES = 8 * 1024 * 1024;
const ALLOWED = ["image/png", "image/jpeg", "image/webp", "image/gif", "image/avif"];

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  if (!storageConfigured()) {
    return NextResponse.json({ error: "Upload não configurado (variáveis S3_*)." }, { status: 501 });
  }

  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "Envie um arquivo." }, { status: 400 });
  if (!ALLOWED.includes(file.type)) return NextResponse.json({ error: "Formato não suportado." }, { status: 415 });
  if (file.size > MAX_BYTES) return NextResponse.json({ error: "Imagem acima de 8 MB." }, { status: 413 });

  const url = await uploadObject(buildObjectKey(file.name), Buffer.from(await file.arrayBuffer()), file.type);
  return NextResponse.json({ url });
}
