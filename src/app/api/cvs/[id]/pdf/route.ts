import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import puppeteer from "puppeteer";

// Génère le PDF en imprimant la page /print/[id] avec un navigateur headless.
export async function GET(req: Request, { params }: { params: { id: string } }) {
  const s = await getServerSession(authOptions);
  const userId = (s?.user as any)?.id as string | undefined;
  if (!userId) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  const cv = await prisma.cV.findUnique({ where: { id: params.id } });
  if (!cv || cv.userId !== userId) return NextResponse.json({ error: "Introuvable" }, { status: 404 });

  const base = process.env.NEXTAUTH_URL || new URL(req.url).origin;
  const browser = await puppeteer.launch({ headless: true, args: ["--no-sandbox", "--disable-setuid-sandbox"] });
  try {
    const page = await browser.newPage();
    // Transmet le cookie de session pour que /print/[id] soit autorisé
    const cookie = req.headers.get("cookie");
    if (cookie) {
      await page.setExtraHTTPHeaders({ cookie });
    }
    await page.goto(`${base}/print/${params.id}`, { waitUntil: "networkidle0" });
    const pdf = await page.pdf({ format: "A4", printBackground: true, margin: { top: "0", bottom: "0", left: "0", right: "0" } });
    return new NextResponse(pdf as any, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${(cv.title || "cv").replace(/[^a-z0-9]+/gi, "_")}.pdf"`,
      },
    });
  } finally {
    await browser.close();
  }
}
