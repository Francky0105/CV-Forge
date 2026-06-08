import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function uid() {
  const s = await getServerSession(authOptions);
  return (s?.user as any)?.id as string | undefined;
}
async function ownedCV(cvId: string, userId: string) {
  const cv = await prisma.cV.findUnique({ where: { id: cvId } });
  return cv && cv.userId === userId ? cv : null;
}

// Restaurer une version (écrase le CV courant)
export async function POST(_: Request, { params }: { params: { id: string; vid: string } }) {
  const userId = await uid();
  if (!userId) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  if (!(await ownedCV(params.id, userId))) return NextResponse.json({ error: "Introuvable" }, { status: 404 });

  const version = await prisma.cVVersion.findUnique({ where: { id: params.vid } });
  if (!version || version.cvId !== params.id) return NextResponse.json({ error: "Introuvable" }, { status: 404 });

  const snap = version.snapshot as any;
  const updated = await prisma.cV.update({
    where: { id: params.id },
    data: { title: snap.title, template: snap.template, palette: snap.palette, data: snap.data },
  });
  return NextResponse.json(updated);
}

// Supprimer une version
export async function DELETE(_: Request, { params }: { params: { id: string; vid: string } }) {
  const userId = await uid();
  if (!userId) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  if (!(await ownedCV(params.id, userId))) return NextResponse.json({ error: "Introuvable" }, { status: 404 });

  await prisma.cVVersion.deleteMany({ where: { id: params.vid, cvId: params.id } });
  return NextResponse.json({ ok: true });
}
