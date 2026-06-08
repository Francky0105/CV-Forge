import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { randomUUID } from "crypto";

async function uid() {
  const s = await getServerSession(authOptions);
  return (s?.user as any)?.id as string | undefined;
}
async function owned(cvId: string, userId: string) {
  const cv = await prisma.cV.findUnique({ where: { id: cvId } });
  return cv && cv.userId === userId ? cv : null;
}

// Statut actuel du partage
export async function GET(_: Request, { params }: { params: { id: string } }) {
  const userId = await uid();
  if (!userId) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  const cv = await owned(params.id, userId);
  if (!cv) return NextResponse.json({ error: "Introuvable" }, { status: 404 });
  return NextResponse.json({ shareToken: cv.shareToken });
}

// Activer le partage (génère un token)
export async function POST(_: Request, { params }: { params: { id: string } }) {
  const userId = await uid();
  if (!userId) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  if (!(await owned(params.id, userId))) return NextResponse.json({ error: "Introuvable" }, { status: 404 });
  const updated = await prisma.cV.update({
    where: { id: params.id },
    data: { shareToken: randomUUID() },
  });
  return NextResponse.json({ shareToken: updated.shareToken });
}

// Désactiver le partage (révoque le token)
export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  const userId = await uid();
  if (!userId) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  if (!(await owned(params.id, userId))) return NextResponse.json({ error: "Introuvable" }, { status: 404 });
  await prisma.cV.update({ where: { id: params.id }, data: { shareToken: null } });
  return NextResponse.json({ shareToken: null });
}
