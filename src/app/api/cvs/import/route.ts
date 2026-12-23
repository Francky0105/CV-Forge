import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { PDFParse } from "pdf-parse";
import * as pdfjs from "pdfjs-dist/legacy/build/pdf.mjs";
import mammoth from "mammoth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { cvDataFromText, importedTitle, normalizeImportedData } from "@/lib/cv-import";

export const runtime = "nodejs";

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

export async function POST(req: Request) {
  const userId = await uid();
  if (!userId) return NextResponse.json({ error: "Non authentifie" }, { status: 401 });

  const form = await req.formData().catch(() => null);
  if (!form) return NextResponse.json({ error: "Import invalide" }, { status: 400 });

  const file = form.get("file") as File | null;
  const pastedText = String(form.get("text") ?? "").trim();

  try {
    const imported = await readImportSource(file, pastedText);
    if (!imported.text.trim()) {
      return NextResponse.json({ error: "Aucun texte exploitable trouve dans ce CV." }, { status: 400 });
    }

    const jsonData = tryParseCVForgeJson(imported.text);
    const data = stripNullChars(jsonData ?? cvDataFromText(imported.text));
    const title = stripNullChars(importedTitle(data, imported.sourceName)) as string;

    const cv = await prisma.cV.create({
      data: {
        userId,
        title,
        template: "classic",
        palette: "teal",
        data: data as any,
      },
    });

    return NextResponse.json({ id: cv.id, title: cv.title }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Impossible d'importer ce CV.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

async function readImportSource(file: File | null, pastedText: string) {
  if (!file) return { text: pastedText, sourceName: "" };

  try {
    const imported = await readFile(file);
    if (imported.text.trim()) return imported;
  } catch (error) {
    if (!pastedText) throw error;
  }

  return { text: pastedText, sourceName: file.name };
}

async function readFile(file: File) {
  const sourceName = file.name || "CV";
  const extension = sourceName.split(".").pop()?.toLowerCase() ?? "";
  const buffer = Buffer.from(await file.arrayBuffer());

  if (extension === "json" || file.type === "application/json") {
    return { text: buffer.toString("utf8"), sourceName };
  }

  if (extension === "txt" || file.type.startsWith("text/")) {
    return { text: buffer.toString("utf8"), sourceName };
  }

  if (extension === "pdf" || file.type === "application/pdf") {
    return { text: await extractPdfText(buffer), sourceName };
  }

  if (extension === "docx" || file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
    return { text: await extractDocxText(buffer), sourceName };
  }

  throw new Error("Format non supporte. Importe un PDF, DOCX, TXT ou JSON CVForge.");
}

function tryParseCVForgeJson(text: string) {
  try {
    const parsed = JSON.parse(text);
    return normalizeImportedData(parsed?.data ?? parsed);
  } catch {
    return null;
  }
}

async function extractPdfText(buffer: Buffer) {
  try {
    return await extractPdfTextWithPdfJs(pdfjs, buffer);
  } catch {
    // Fall through to the parser below.
  }

  const parser = new PDFParse({ data: new Uint8Array(buffer) });
  try {
    const result = await parser.getText({ parseHyperlinks: true, pageJoiner: "\n" });
    return result.text ?? "";
  } finally {
    await parser.destroy?.();
  }
}

async function extractPdfTextWithPdfJs(pdfjs: any, buffer: Buffer) {
  const loadingTask = pdfjs.getDocument({
    data: new Uint8Array(buffer),
    disableFontFace: true,
    isEvalSupported: false,
    useSystemFonts: true,
    useWorkerFetch: false,
  });

  const pdf = await loadingTask.promise;
  try {
    const pages: string[] = [];
    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
      const page = await pdf.getPage(pageNumber);
      pages.push(await extractPageText(page));
    }
    return pages.filter(Boolean).join("\n\n");
  } finally {
    await pdf.destroy?.();
    await loadingTask.destroy?.();
  }
}

async function extractPageText(page: any) {
  const tc = await page.getTextContent({ normalizeWhitespace: false, disableCombineTextItems: false });
  const items = (tc.items ?? [])
    .map((item: any) => ({
      str: String(item.str ?? "").replace(/\s+/g, " ").trim(),
      x: Number(item.transform?.[4] ?? 0),
      y: Number(item.transform?.[5] ?? 0),
    }))
    .filter((item: { str: string }) => item.str);

  if (!items.length) return "";

  const split = inferColumnSplit(items, Number(page.view?.[2] ?? 0));
  const columns = split ? [items.filter((item: any) => item.x >= split), items.filter((item: any) => item.x < split)] : [items];
  return columns.map((column) => linesToText(itemsToLines(column))).filter(Boolean).join("\n\n");
}

function inferColumnSplit(items: Array<{ x: number }>, pageWidth: number) {
  const xs = Array.from(new Set(items.map((item) => Math.round(item.x)))).sort((a, b) => a - b);
  if (xs.length < 4) return null;

  let bestGap = 0;
  let split: number | null = null;
  for (let i = 1; i < xs.length; i += 1) {
    const gap = xs[i] - xs[i - 1];
    if (gap > bestGap) {
      bestGap = gap;
      split = Math.round((xs[i] + xs[i - 1]) / 2);
    }
  }

  const threshold = Math.max(80, pageWidth * 0.12);
  return bestGap >= threshold ? split : null;
}

function itemsToLines(items: Array<{ str: string; x: number; y: number }>) {
  const sorted = [...items].sort((a, b) => b.y - a.y || a.x - b.x);
  const lines: Array<Array<{ str: string; x: number; y: number }>> = [];
  let current: Array<{ str: string; x: number; y: number }> = [];
  let anchorY: number | null = null;

  for (const item of sorted) {
    if (anchorY === null || Math.abs(item.y - anchorY) <= 2) {
      current.push(item);
      anchorY = anchorY === null ? item.y : (anchorY + item.y) / 2;
      continue;
    }

    lines.push(current);
    current = [item];
    anchorY = item.y;
  }

  if (current.length) lines.push(current);
  return lines;
}

function linesToText(lines: Array<Array<{ str: string; x: number; y: number }>>) {
  return lines
    .map((line) =>
      line
        .sort((a, b) => a.x - b.x)
        .map((item) => item.str)
        .join(" ")
        .replace(/\s+/g, " ")
        .replace(/\s+([,.;:!?%])/g, "$1")
        .trim(),
    )
    .filter(Boolean)
    .join("\n");
}

async function extractDocxText(buffer: Buffer) {
  const result = await mammoth.extractRawText({ buffer });
  return result.value ?? "";
}
