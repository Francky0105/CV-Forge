import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function uid() {
  const s = await getServerSession(authOptions);
  return (s?.user as any)?.id as string | undefined;
}
async function owned(id: string, userId: string) {
  const cv = await prisma.cV.findUnique({ where: { id } });
  return cv && cv.userId === userId ? cv : null;
}

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const id = await uid();
  if (!id) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  const cv = await owned(params.id, id);
  if (!cv) return NextResponse.json({ error: "Introuvable" }, { status: 404 });
  return NextResponse.json(cv);
}

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const id = await uid();
  if (!id) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  if (!(await owned(params.id, id))) return NextResponse.json({ error: "Introuvable" }, { status: 404 });
  const b = await req.json().catch(() => ({}));
  const cv = await prisma.cV.update({
    where: { id: params.id },
    data: { title: b.title, template: b.template, palette: b.palette, data: b.data },
  });
  return NextResponse.json(cv);
}

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  const id = await uid();
  if (!id) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  if (!(await owned(params.id, id))) return NextResponse.json({ error: "Introuvable" }, { status: 404 });
  await prisma.cV.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
