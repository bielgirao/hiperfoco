import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

const endpoint = process.env.S3_ENDPOINT;
const region = process.env.S3_REGION || "auto";
const bucket = process.env.S3_BUCKET;
const accessKeyId = process.env.S3_ACCESS_KEY_ID;
const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY;
const publicUrl = (process.env.S3_PUBLIC_URL ?? "").replace(/\/$/, "");

let client: S3Client | null = null;

export function storageConfigured() {
  return Boolean(endpoint && bucket && accessKeyId && secretAccessKey && publicUrl);
}

function getClient(): S3Client {
  if (!storageConfigured()) {
    throw new Error("Upload não configurado: defina as variáveis S3_* no ambiente.");
  }
  client ??= new S3Client({
    region,
    endpoint,
    forcePathStyle: true,
    credentials: { accessKeyId: accessKeyId!, secretAccessKey: secretAccessKey! },
  });
  return client;
}

export function buildObjectKey(filename: string): string {
  const safe = filename.toLowerCase().replace(/[^a-z0-9.-]/g, "-").replace(/-+/g, "-");
  return `posts/${crypto.randomUUID()}-${safe}`;
}

export async function uploadObject(key: string, body: Buffer, contentType: string) {
  await getClient().send(
    new PutObjectCommand({ Bucket: bucket, Key: key, Body: body, ContentType: contentType }),
  );
  return `${publicUrl}/${key}`;
}
