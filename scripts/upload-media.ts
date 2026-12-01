/**
 * Sobe os áudios da rádio (public/radio/**) para o bucket R2, nas mesmas chaves (radio/...).
 * Depois, defina RADIO_BASE_URL=<S3_PUBLIC_URL> no servidor para a rádio tocar do R2.
 *
 * uso: npm run media:upload   (lê S3_* do .env)
 */
import { HeadObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";

const { S3_ENDPOINT, S3_BUCKET, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY, S3_REGION } = process.env;
if (!S3_ENDPOINT || !S3_BUCKET || !S3_ACCESS_KEY_ID || !S3_SECRET_ACCESS_KEY) {
  console.error("Defina S3_ENDPOINT, S3_BUCKET, S3_ACCESS_KEY_ID e S3_SECRET_ACCESS_KEY no .env");
  process.exit(1);
}

const client = new S3Client({
  region: S3_REGION || "auto",
  endpoint: S3_ENDPOINT,
  forcePathStyle: true,
  credentials: { accessKeyId: S3_ACCESS_KEY_ID, secretAccessKey: S3_SECRET_ACCESS_KEY },
});

const ROOT = path.join(process.cwd(), "public");
const TYPES: Record<string, string> = { ".mp3": "audio/mpeg", ".m4a": "audio/mp4", ".ogg": "audio/ogg" };

async function* walk(dir: string): AsyncGenerator<string> {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else if (TYPES[path.extname(entry.name).toLowerCase()]) yield full;
  }
}

async function exists(key: string, size: number) {
  try {
    const head = await client.send(new HeadObjectCommand({ Bucket: S3_BUCKET, Key: key }));
    return head.ContentLength === size;
  } catch {
    return false;
  }
}

async function main() {
  let sent = 0;
  let skipped = 0;
  for await (const file of walk(path.join(ROOT, "radio"))) {
    const key = path.relative(ROOT, file).split(path.sep).join("/");
    const { size } = await stat(file);
    if (await exists(key, size)) {
      skipped++;
      continue;
    }
    await client.send(
      new PutObjectCommand({
        Bucket: S3_BUCKET,
        Key: key,
        Body: await readFile(file),
        ContentType: TYPES[path.extname(file).toLowerCase()],
        CacheControl: "public, max-age=2592000",
      }),
    );
    sent++;
    console.log(`enviado: ${key} (${(size / 1024 / 1024).toFixed(1)} MB)`);
  }
  console.log(`pronto: ${sent} enviados, ${skipped} já estavam lá.`);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
