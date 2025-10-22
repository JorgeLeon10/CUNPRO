// prisma/seeds/seed-core.ts
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

const SCHOOLS = [
  "Transformación Empresarial",
  "Diseño y Comunicación",
  "Ingeniería",
  "Ciencias Sociales y Gobierno",
];

// Programas por escuela (mínimos para que veas datos en UI)
const PROGRAMS: Record<string, { name: string; gridVersion?: string; totalSemesters?: number }[]> = {
  "Transformación Empresarial": [
    { name: "Administración de Empresas", gridVersion: "1036", totalSemesters: 9 },
    { name: "Contaduría Pública" },
    { name: "Publicidad y Mercadeo" },
  ],
  "Diseño y Comunicación": [
    { name: "Comunicación Social" },
    { name: "Diseño Gráfico" },
    { name: "Dirección y Producción de Medios Audiovisuales" },
  ],
  "Ingeniería": [
    { name: "Ingeniería de Sistemas" },
    { name: "Ingeniería Electrónica" },
    { name: "Ingeniería Industrial" },
  ],
  "Ciencias Sociales y Gobierno": [
    { name: "Derecho" },
    { name: "Administración Pública" },
  ],
};

export async function seedCore(p = prisma) {
  console.log("🏫 Sembrando escuelas y programas desde cero...");

  // 1) Crear escuelas en el ORDEN definido (IDs empiezan en 1 tras reset)
  const schools = [];
  for (const name of SCHOOLS) {
    const school = await p.school.create({ data: { name } });
    schools.push(school);
  }
  console.log("✅ Escuelas:", schools.map(s => `${s.id}:${s.name}`).join(" | "));

  // 2) Crear programas por escuela (evita duplicados por la @@unique compuesta)
  for (const school of schools) {
    const list = PROGRAMS[school.name] ?? [];
    for (const item of list) {
      await p.program.upsert({
        where: { schoolId_name: { schoolId: school.id, name: item.name } },
        update: {
          gridVersion: item.gridVersion ?? "1000",
          totalSemesters: item.totalSemesters ?? 8,
        },
        create: {
          name: item.name,
          gridVersion: item.gridVersion ?? "1000",
          totalSemesters: item.totalSemesters ?? 8,
          schoolId: school.id,
        },
      });
    }
  }
  const te = await p.school.findFirst({ where: { name: "Transformación Empresarial" } });
if (te) {
  const MUST_HAVE = [
    { name: "Administración de Empresas", gridVersion: "1036", totalSemesters: 9 },
    { name: "Contaduría Pública",        gridVersion: "1000", totalSemesters: 8 },
    { name: "Publicidad y Mercadeo",     gridVersion: "1000", totalSemesters: 8 },
  ];

  for (const item of MUST_HAVE) {
    await p.program.upsert({
      where: { schoolId_name: { schoolId: te.id, name: item.name } }, // @@unique([schoolId, name])
      update: { gridVersion: item.gridVersion, totalSemesters: item.totalSemesters },
      create: { ...item, schoolId: te.id },
    });
  }
}

  console.log("🎉 Programas listos.");
}
