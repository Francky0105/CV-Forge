import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { readFileSync } from "fs";
import { join } from "path";
import { sampleCV } from "../src/lib/cv-helpers";
import { franckCV } from "./franck";

const prisma = new PrismaClient();

async function main() {
  const email = "demo@cvforge.app";
  const passwordHash = await bcrypt.hash("demo1234", 12);
  const user = await prisma.user.upsert({
    where: { email },
    update: { name: "Compte Démo", passwordHash },
    create: { email, name: "Compte Démo", passwordHash },
  });

  const count = await prisma.cV.count({ where: { userId: user.id } });
  if (count === 0) {
    // Photo embarquée -> data URL
    let photoDataUrl = "";
    try {
      const buf = readFileSync(join(__dirname, "assets", "franck.jpg"));
      photoDataUrl = "data:image/jpeg;base64," + buf.toString("base64");
    } catch {}

    await prisma.cV.create({
      data: { userId: user.id, title: "CV Franck (Aurora)", template: "aurora", palette: "ocre", data: franckCV(photoDataUrl) as any },
    });
    await prisma.cV.create({
      data: { userId: user.id, title: "CV Designer (exemple)", template: "spectrum", palette: "plum", data: sampleCV() as any },
    });
  }
  console.log("Seed terminé. Compte démo : demo@cvforge.app / demo1234");
}
main().finally(() => prisma.$disconnect());
