import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function uid() {
  const s = await getServerSession(authOptions);
  return (s?.user as any)?.id as string | undefined;
}
async function owned(cvId: string, userId: string) {
  const cv = await prisma.cV.findUnique({ where: { id: cvId } });
  return cv && cv.userId === userId ? cv : null;
}

// Liste des versions (sans le snapshot pour alléger)
export async function GET(_: Request, { params }: { params: { id: string } }) {
  const userId = await uid();
  if (!userId) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  if (!(await owned(params.id, userId))) return NextResponse.json({ error: "Introuvable" }, { status: 404 });

  const versions = await prisma.cVVersion.findMany({
    where: { cvId: params.id },
    orderBy: { createdAt: "desc" },
    select: { id: true, label: true, createdAt: true },
  });
  return NextResponse.json(versions);
}

// Créer un snapshot de la version actuelle
export async function POST(req: Request, { params }: { params: { id: string } }) {
  const userId = await uid();
  if (!userId) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  const cv = await owned(params.id, userId);
  if (!cv) return NextResponse.json({ error: "Introuvable" }, { status: 404 });

  const { label } = await req.json().catch(() => ({ label: "" }));
  const version = await prisma.cVVersion.create({
    data: {
      cvId: params.id,
      label: label || "",
      snapshot: { title: cv.title, template: cv.template, palette: cv.palette, data: cv.data } as any,
    },
  });
  return NextResponse.json({ id: version.id, label: version.label, createdAt: version.createdAt }, { status: 201 });
}
