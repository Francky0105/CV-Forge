import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { AlignmentType, Document, HeadingLevel, Packer, Paragraph, TextRun } from "docx";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { CVData } from "@/lib/types";

export const runtime = "nodejs";

async function uid() {
  const s = await getServerSession(authOptions);
  return (s?.user as any)?.id as string | undefined;
}

export async function GET(req: Request, { params }: { params: { id: string } }) {
  const userId = await uid();
  if (!userId) return NextResponse.json({ error: "Non authentifie" }, { status: 401 });

  const cv = await prisma.cV.findUnique({ where: { id: params.id } });
  if (!cv || cv.userId !== userId) return NextResponse.json({ error: "Introuvable" }, { status: 404 });

  const doc = buildWordDocument(cv.title, cv.data as unknown as CVData);
  const buffer = await Packer.toBuffer(doc);
  const name = sanitizeFilename(cv.title || "cv");

  return new NextResponse(buffer as any, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "Content-Disposition": `attachment; filename="${name}.docx"`,
    },
  });
}

function buildWordDocument(title: string, data: CVData) {
  const children: Paragraph[] = [];

  children.push(
    new Paragraph({
      children: [new TextRun({ text: data.fullName || title || "CV", bold: true, size: 32 })],
      heading: HeadingLevel.TITLE,
      alignment: AlignmentType.CENTER,
      spacing: { after: 120 },
    }),
  );

  if (data.title) {
    children.push(
      new Paragraph({
        children: [new TextRun({ text: data.title, italics: true, size: 22 })],
        alignment: AlignmentType.CENTER,
        spacing: { after: 120 },
      }),
    );
  }

  const contactLine = [data.location, data.email, data.phone].filter(Boolean).join("  |  ");
  if (contactLine) {
    children.push(
      new Paragraph({
        children: [new TextRun({ text: contactLine, size: 18 })],
        alignment: AlignmentType.CENTER,
        spacing: { after: 180 },
      }),
    );
  }

  pushSection(children, "Profil");
  if (data.summary) {
    children.push(textParagraph(data.summary));
  }

  pushSection(children, "Experiences");
  data.experiences.forEach((exp) => {
    children.push(
      new Paragraph({
        children: [
          new TextRun({ text: exp.role || "Poste", bold: true }),
          new TextRun({ text: exp.org ? ` · ${exp.org}` : "" }),
        ],
        spacing: { after: 40 },
      }),
    );
    const dates = [exp.start, exp.current ? "Aujourd'hui" : exp.end].filter(Boolean).join(" - ");
    if (dates) {
      children.push(
        new Paragraph({
          children: [new TextRun({ text: dates, italics: true, size: 18, color: "666666" })],
          spacing: { after: 40 },
        }),
      );
    }
    exp.bullets.filter(Boolean).forEach((bullet) => {
      children.push(bulletParagraph(bullet));
    });
  });

  pushSection(children, "Formation");
  data.education.forEach((edu) => {
    children.push(
      new Paragraph({
        children: [
          new TextRun({ text: edu.degree || "Formation", bold: true }),
          new TextRun({ text: edu.school ? ` · ${edu.school}` : "" }),
        ],
        spacing: { after: 40 },
      }),
    );
    const dates = [edu.start, edu.end].filter(Boolean).join(" - ");
    if (dates) {
      children.push(
        new Paragraph({
          children: [new TextRun({ text: dates, italics: true, size: 18, color: "666666" })],
          spacing: { after: 40 },
        }),
      );
    }
    if (edu.note) children.push(textParagraph(edu.note));
  });

  if (data.skillGroups.length) {
    pushSection(children, "Competences");
    data.skillGroups.forEach((group) => {
      children.push(
        new Paragraph({
          children: [new TextRun({ text: group.label || "Compétences", bold: true })],
          spacing: { before: 40, after: 20 },
        }),
      );
      if (group.items) children.push(textParagraph(group.items));
    });
  }

  if (data.languages.length) {
    pushSection(children, "Langues");
    data.languages.forEach((lang) => {
      children.push(
        new Paragraph({
          children: [new TextRun({ text: [lang.name, lang.level].filter(Boolean).join(" - ") })],
          bullet: { level: 0 },
          spacing: { after: 20 },
        }),
      );
    });
  }

  if (data.certifications.length) {
    pushSection(children, "Certifications");
    data.certifications.forEach((cert) => {
      children.push(
        new Paragraph({
          children: [new TextRun({ text: [cert.name, cert.issuer, cert.year].filter(Boolean).join(" - ") })],
          bullet: { level: 0 },
          spacing: { after: 20 },
        }),
      );
    });
  }

  if (data.projects.length) {
    pushSection(children, "Projets");
    data.projects.forEach((project) => {
      children.push(
        new Paragraph({
          children: [new TextRun({ text: project.name || "Projet", bold: true })],
          spacing: { after: 20 },
        }),
      );
      if (project.tech) {
        children.push(textParagraph(project.tech));
      }
      if (project.description) {
        children.push(textParagraph(project.description));
      }
    });
  }

  if (data.interests) {
    pushSection(children, "Centres d'interet");
    children.push(textParagraph(data.interests));
  }

  return new Document({
    creator: "CVForge",
    title: title || data.fullName || "CV",
    description: "Export Word CVForge",
    sections: [{ children }],
  });
}

function pushSection(children: Paragraph[], label: string) {
  children.push(
    new Paragraph({
      children: [new TextRun({ text: label.toUpperCase(), bold: true, size: 22, color: "1f2937" })],
      spacing: { before: 200, after: 80 },
    }),
  );
}

function textParagraph(text: string) {
  return new Paragraph({
    children: [new TextRun({ text })],
    spacing: { after: 40 },
  });
}

function bulletParagraph(text: string) {
  return new Paragraph({
    children: [new TextRun({ text })],
    bullet: { level: 0 },
    spacing: { after: 20 },
  });
}

function sanitizeFilename(value: string) {
  return (value || "cv").replace(/[^a-z0-9]+/gi, "_").replace(/^_+|_+$/g, "").toLowerCase() || "cv";
}
