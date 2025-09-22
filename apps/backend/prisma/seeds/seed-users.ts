// prisma/seeds/seed-users.ts
import { PrismaClient, Role } from "@prisma/client";
import * as bcrypt from "bcryptjs";

const prisma = new PrismaClient();
type Role = "ADMIN" | "STUDENT";

export async function seedUsers() {
  console.log("👤 Creando usuarios en tabla User...");

  const adminPassword = await bcrypt.hash("admin123", 10);
  const studentPassword = await bcrypt.hash("estudiante123", 10);

  // ⚡ IMPORTANTE: asegurarse que schoolId=1 y programId=1 existen
  // (ya los crea seed-core.ts)

  // Admin directo en User
  await prisma.user.upsert({
    where: { email: "ana_admin@cun.edu.co" },
    update: {},
    create: {
      cedula: "100000001",
      email: "ana_admin@cun.edu.co",
      password: adminPassword,
      name: "Ana",
      lastName: "Admin",
      role: Role.ADMIN,
      school: { connect: { id: 1 } }, // Escuela de Transformación Empresarial
    },
  });

  // Estudiante directo en User
  await prisma.user.upsert({
    where: { email: "estudiante.prueba@cun.edu.co" },
    update: {},
    create: {
      cedula: "200000001",
      email: "estudiante.prueba@cun.edu.co",
      password: studentPassword,
      name: "Estu",
      lastName: "Prueba",
      role: Role.STUDENT,
      school: { connect: { id: 1 } },   // misma escuela
      program: { connect: { id: 1 } }, // Programa Administración de Empresas
    },
  });

  console.log("✅ Usuarios en User listos");
}
