import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import CVRenderer from "@/components/cv/CVRenderer";
import { paletteById } from "@/lib/palettes";
import type { CVData, TemplateId } from "@/lib/types";

export default async function SharePage({ params }: { params: { token: string } }) {
  const cv = await prisma.cV.findUnique({ where: { shareToken: params.token } });
  if (!cv) notFound();

  return (
    <div className="min-h-screen bg-[#e8e5dd] flex flex-col items-center py-8 px-4">
      <div className="w-full max-w-[794px]">
        <div className="mb-4 flex items-center justify-between">
          <span className="font-display text-xl font-bold">
            CV<span className="text-brand italic">Forge</span>
          </span>
          <span className="text-sm text-ink/50">Partagé via CVForge</span>
        </div>
        <div style={{ boxShadow: "0 10px 40px rgba(0,0,0,.18)" }}>
          <CVRenderer
            data={cv.data as unknown as CVData}
            template={cv.template as TemplateId}
            palette={paletteById(cv.palette)}
          />
        </div>
        <p className="mt-4 text-center text-xs text-ink/30">
          Créé avec <strong>CVForge</strong>
        </p>
      </div>
    </div>
  );
}
