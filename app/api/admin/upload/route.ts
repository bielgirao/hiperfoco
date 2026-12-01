import { NextResponse } from "next/server";

import { auth } from "@/lib/auth";
import { buildObjectKey, storageConfigured, uploadObject } from "@/lib/storage";

const IMAGE = ["image/png", "image/jpeg", "image/webp", "image/gif", "image/avif"];
const AUDIO = ["audio/mpeg", "audio/mp4", "audio/x-m4a", "audio/ogg", "audio/wav", "audio/x-wav", "audio/webm"];
const MAX_IMAGE = 10 * 1024 * 1024;
const MAX_AUDIO = 40 * 1024 * 1024;

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  if (!storageConfigured()) {
    return NextResponse.json({ error: "Upload não configurado (variáveis S3_*)." }, { status: 501 });
  }

  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "Envie um arquivo." }, { status: 400 });

  const kind = IMAGE.includes(file.type) ? "images" : AUDIO.includes(file.type) ? "audio" : null;
  if (!kind) return NextResponse.json({ error: "Formato não suportado (imagem ou áudio)." }, { status: 415 });
  const max = kind === "images" ? MAX_IMAGE : MAX_AUDIO;
  if (file.size > max) {
    return NextResponse.json({ error: `Arquivo acima de ${max / 1024 / 1024} MB.` }, { status: 413 });
  }

  const url = await uploadObject(
    buildObjectKey(file.name, kind),
    Buffer.from(await file.arrayBuffer()),
    file.type,
  );
  return NextResponse.json({ url, kind });
}
