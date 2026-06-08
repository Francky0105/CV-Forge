import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { isConfigured, uploadPhoto } from "@/lib/s3";

export async function POST(req: Request) {
  const s = await getServerSession(authOptions);
  if (!s) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const fd = await req.formData().catch(() => null);
  const file = fd?.get("file") as File | null;
  if (!file) return NextResponse.json({ error: "Fichier manquant" }, { status: 400 });

  if (!file.type.startsWith("image/")) {
    return NextResponse.json({ error: "Type de fichier non autorisé" }, { status: 400 });
  }

  const buf = Buffer.from(await file.arrayBuffer());

  // Fallback data-URL si S3/R2 non configuré
  if (!isConfigured()) {
    const url = `data:${file.type};base64,${buf.toString("base64")}`;
    return NextResponse.json({ url });
  }

  const url = await uploadPhoto(buf, file.type);
  return NextResponse.json({ url });
}
