// apps/backend/src/programs/programs.service.ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ProgramsService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.program.findMany({
      select: { id: true, name: true, schoolId: true, totalSemesters: true, gridVersion: true },
      orderBy: { id: 'asc' },
    });
  }

  findBySchool(schoolId: number) {
    return this.prisma.program.findMany({
      where: { schoolId },
      select: { id: true, name: true, schoolId: true, totalSemesters: true, gridVersion: true },
      orderBy: { id: 'asc' },
    });
<<<<<<< HEAD
  }

  // Si tu front pide “code”, no existe en BD; usa name como “code” o elimina este método.
  findByCode(_code: string) {
    // NO hay columna `code` en Program. Decide si la agregas (ver Opción B) o elimina esta ruta.
    return null;
  }


=======
  }

  // Si tu front pide “code”, no existe en BD; usa name como “code” o elimina este método.
  findByCode(_code: string) {
    // NO hay columna `code` en Program. Decide si la agregas (ver Opción B) o elimina esta ruta.
    return null;
  }
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
}
