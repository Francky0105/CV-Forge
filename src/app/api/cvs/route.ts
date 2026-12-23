import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sampleCV } from "@/lib/cv-helpers";
import { franckCV } from "../../../../prisma/franck";
import { readFileSync } from "fs";
import { join } from "path";

function stripNullChars(value: unknown): any {
  if (typeof value === "string") return value.replace(/\u0000/g, "");
  if (Array.isArray(value)) return value.map(stripNullChars);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, stripNullChars(item)]));
  }
  return value;
}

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
  let data = body.data || (sampleCV() as any);
  let title = body.title || "Mon CV";
  let template = body.template || "aurora";
  let palette = body.palette || "ocre";
  if (body.preset === "franck") {
    let photoDataUrl = "";
    try {
      const photo = readFileSync(join(process.cwd(), "prisma", "assets", "franck.jpg"));
      photoDataUrl = "data:image/jpeg;base64," + photo.toString("base64");
    } catch {}
    data = franckCV(photoDataUrl) as any;
    title = "CV Franck (Aurora)";
    template = "aurora";
    palette = "ocre";
  }
  data = stripNullChars(data);
  const cv = await prisma.cV.create({
    data: {
      userId: id,
      title,
      template,
      palette,
      data,
    },
  });
  return NextResponse.json(cv, { status: 201 });
}
