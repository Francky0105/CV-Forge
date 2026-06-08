import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import DashboardClient from "@/components/editor/DashboardClient";

export default async function Dashboard() {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as any)?.id;
  if (!userId) redirect("/login");
  const cvs = await prisma.cV.findMany({ where: { userId }, orderBy: { updatedAt: "desc" } });
  const list = cvs.map((c: typeof cvs[number]) => ({ id: c.id, title: c.title, template: c.template, palette: c.palette, updatedAt: c.updatedAt.toISOString() }));
  return <DashboardClient name={session?.user?.name ?? ""} cvs={list} />;
}
