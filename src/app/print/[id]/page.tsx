import { getServerSession } from "next-auth";
import { notFound, redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import CVRenderer from "@/components/cv/CVRenderer";
import { paletteById } from "@/lib/palettes";
import type { CVData, TemplateId } from "@/lib/types";

// Page rendue plein format A4, imprimée par Puppeteer.
export default async function PrintPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as any)?.id;
  if (!userId) redirect("/login");
  const cv = await prisma.cV.findUnique({ where: { id: params.id } });
  if (!cv || cv.userId !== userId) notFound();
  return (
    <>
      <style>{`@page{size:A4;margin:0} body{background:#fff;background-image:none} .cv-root{box-shadow:none;width:210mm;min-height:297mm}`}</style>
      <CVRenderer data={cv.data as unknown as CVData} template={cv.template as TemplateId} palette={paletteById(cv.palette)} />
    </>
  );
}
