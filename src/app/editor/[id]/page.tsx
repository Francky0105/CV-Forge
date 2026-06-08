import { getServerSession } from "next-auth";
import { redirect, notFound } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Editor from "@/components/editor/Editor";
import type { CVData, TemplateId } from "@/lib/types";

export default async function EditorPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as any)?.id;
  if (!userId) redirect("/login");
  const cv = await prisma.cV.findUnique({ where: { id: params.id } });
  if (!cv || cv.userId !== userId) notFound();
  return (
    <Editor
      id={cv.id}
      initialTitle={cv.title}
      initialTemplate={cv.template as TemplateId}
      initialPalette={cv.palette}
      initialData={cv.data as unknown as CVData}
    />
  );
}
