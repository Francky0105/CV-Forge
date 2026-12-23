import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { existsSync } from "fs";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

// Génère le PDF en imprimant la page /print/[id] avec un navigateur headless.
export async function GET(req: Request, { params }: { params: { id: string } }) {
  const s = await getServerSession(authOptions);
  const userId = (s?.user as any)?.id as string | undefined;
  if (!userId) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  const cv = await prisma.cV.findUnique({ where: { id: params.id } });
  if (!cv || cv.userId !== userId) return NextResponse.json({ error: "Introuvable" }, { status: 404 });

  const base = process.env.NEXTAUTH_URL || new URL(req.url).origin;
  let browser: import("puppeteer").Browser | undefined;
  try {
    const { default: puppeteer } = await import(/* webpackIgnore: true */ "puppeteer");
    const executablePath = process.env.PUPPETEER_EXECUTABLE_PATH || findBrowserExecutable();
    browser = await puppeteer.launch({
      headless: true,
      ...(executablePath ? { executablePath } : {}),
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });
    const page = await browser.newPage();
    // Transmet le cookie de session pour que /print/[id] soit autorisé
    const cookie = req.headers.get("cookie");
    if (cookie) {
      await page.setExtraHTTPHeaders({ cookie });
    }
    const printResponse = await page.goto(`${base}/print/${params.id}`, {
      waitUntil: "domcontentloaded",
      timeout: 60000,
    });
    if (!printResponse || !printResponse.ok()) {
      throw new Error(`Impossible de charger la page d'impression (HTTP ${printResponse?.status() ?? "inconnu"}).`);
    }
    await page.waitForSelector(".cv-root", { timeout: 60000 });
    const pdf = await page.pdf({ format: "A4", printBackground: true, margin: { top: "0", bottom: "0", left: "0", right: "0" } });
    return new NextResponse(pdf as any, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${(cv.title || "cv").replace(/[^a-z0-9]+/gi, "_")}.pdf"`,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Impossible de générer le PDF.";
    console.error("PDF export failed:", error);
    return NextResponse.json({ error: message }, { status: 500 });
  } finally {
    if (browser) await browser.close();
  }
}

function findBrowserExecutable() {
  if (process.platform !== "win32") return undefined;
  const candidates = [
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  ];
  return candidates.find((candidate) => existsSync(candidate));
}
