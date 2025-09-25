//prisma/seddas/seed-cycles.ts

import {Prisma, PrismaClient} from '@prisma/client';
console.log("⚡ Cargando seed-cycles.ts");
/// 
export async function seedCycles(prisma: PrismaClient) {
console.log('Seed de SubjectCycle (ciclos). Tecnico|Tecnologo|Profesional');

const SCHOOL_NAME = "Escuela de transformación empresarial";
const PROGRAM_NAME = "Administración de Empresas";
// aca se guardan Los ciclos del programa  'T','G','P' 
type CycleCode = 'T' | 'G' | 'P';

//Mapeo de materia -> por ciclos
//Escuela de trasnformacion empresarial- Adminitracion de empresa-Semestre-1-9 

const CYCLES_BY_SUBJECT: Record<string, CycleCode[]> = {
  AED04: ['T', 'G', 'P'],
  AEE01: ['T', 'G', 'P'],
  AED01: ['T', 'G', 'P'],
  AE009: ['T', 'G', 'P'],
  AED02: ['T', 'G', 'P'],
  AED03: ['T', 'G', 'P'],
  TI010: ['T', 'G'],
  TI008: ['T', 'G', 'P'],
  TI004: ['T'],
  // ➜ añade aquí Sem 2..9
};


  const school = await prisma.school.findFirst({ where: { name: SCHOOL_NAME } });
  if (!school) throw new Error(`School "${SCHOOL_NAME}" no existe (corre seed-core primero).`);

  const program = await prisma.program.findFirst({
    where: { name: PROGRAM_NAME, schoolId: school.id },
    include:{subjects:true},
  });
  if (!program) throw new Error(`Program "${PROGRAM_NAME}" no existe (corre seed-core primero).`);
  
  

  //Por cada Mateteria se le asigna los ciclos a los que pertenece
  

  // Trae las subjects del programa
  const subjects = await prisma.subject.findMany({
    where: { programId: program.id },
    select: { id: true, code: true },
  });

  const byCode = new Map(subjects.map(s => [s.code, s]));

  let created = 0;
  for (const [subjectCode, cycles] of Object.entries(CYCLES_BY_SUBJECT)) {
    const subj = byCode.get(subjectCode);
    if (!subj) {
      console.warn(`⚠️ No se encontró Subject con code=${subjectCode}. Sáltando…`);
      continue;
    }

    for (const cycleCode of cycles) {
      await prisma.subjectCycle.upsert({
        where: { subjectId_cycleCode: { subjectId: subj.id, cycleCode } },
        update: {},
        create: { subjectId: subj.id, cycleCode },
      });
      created++;
    }
  }

  console.log(`✅ SubjectCycle listo. Relaciones creadas/aseguradas: ${created}`);
}