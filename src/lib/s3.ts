import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { randomUUID } from "crypto";

let _client: S3Client | null = null;

function client() {
  if (!_client) {
    _client = new S3Client({
      region: process.env.S3_REGION || "auto",
      endpoint: process.env.S3_ENDPOINT,
      credentials: {
        accessKeyId: process.env.S3_ACCESS_KEY_ID!,
        secretAccessKey: process.env.S3_SECRET_ACCESS_KEY!,
      },
      // forcePathStyle requis pour Cloudflare R2 et MinIO
      forcePathStyle: !!process.env.S3_ENDPOINT,
    });
  }
  return _client;
}

export function isConfigured() {
  return !!(process.env.S3_BUCKET && process.env.S3_ACCESS_KEY_ID && process.env.S3_SECRET_ACCESS_KEY);
}

export async function uploadPhoto(buffer: Buffer, mime: string): Promise<string> {
  const ext = mime.split("/")[1]?.replace("jpeg", "jpg") || "jpg";
  const key = `photos/${randomUUID()}.${ext}`;
  await client().send(
    new PutObjectCommand({
      Bucket: process.env.S3_BUCKET!,
      Key: key,
      Body: buffer,
      ContentType: mime,
    })
  );
  return `${process.env.S3_PUBLIC_URL}/${key}`;
}
