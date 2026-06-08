import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sampleCV } from "@/lib/cv-helpers";

async function uid() {
  const s = await getServerSession(authOptions);
  return (s?.user as any)?.id as string | undefined;
}

export async function GET() {
  const id = await uid();
  if (!id) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  const cvs = await prisma.cV.findMany({ where: { userId: id }, orderBy: { updatedAt: "desc" } });
  return NextResponse.json(cvs);
}

export async function POST(req: Request) {
  const id = await uid();
  if (!id) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const cv = await prisma.cV.create({
    data: {
      userId: id,
      title: body.title || "Mon CV",
      template: body.template || "aurora",
      palette: body.palette || "ocre",
      data: body.data || (sampleCV() as any),
    },
  });
  return NextResponse.json(cv, { status: 201 });
}
