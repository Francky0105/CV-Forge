import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function uid() {
  const s = await getServerSession(authOptions);
  return (s?.user as any)?.id as string | undefined;
}

export async function POST(_: Request, { params }: { params: { id: string } }) {
  const userId = await uid();
  if (!userId) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const src = await prisma.cV.findUnique({ where: { id: params.id } });
  if (!src || src.userId !== userId) return NextResponse.json({ error: "Introuvable" }, { status: 404 });

  const copy = await prisma.cV.create({
    data: {
      userId,
      title: `Copie de ${src.title}`,
      template: src.template,
      palette: src.palette,
      data: src.data as any,
    },
  });
  return NextResponse.json(copy, { status: 201 });
}
