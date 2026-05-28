import { PrismaClient, Role } from "@prisma/client";
import * as bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  const email = "admin@massoterapia.com";
  const passwordHash = await bcrypt.hash("Admin@123456", 12);

  await prisma.user.upsert({
    where: { email },
    update: {
      name: "Administrador",
      phone: "(00) 00000-0000",
      passwordHash,
      role: Role.ADMIN,
      deletedAt: null
    },
    create: {
      name: "Administrador",
      email,
      phone: "(00) 00000-0000",
      passwordHash,
      role: Role.ADMIN
    }
  });

  console.log("Admin inicial criado/atualizado: admin@massoterapia.com / Admin@123456");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
