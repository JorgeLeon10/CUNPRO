// apps/backend/src/subjects/subjects.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SubjectsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Lista todas las materias de un programa específico
   */
  async findByProgram(programId: number) {
    return this.prisma.subject.findMany({
      where: { programId },
      orderBy: {
        semester: 'asc',
      },
    });
  }

  /**
   * Busca una materia por su ID.
   * Devuelve null si no la encuentra (igual que el mock).
   */
  async findOne(id: number) {
    const subject = await this.prisma.subject.findUnique({
      where: { id },
    });
    return subject; // Devuelve el objeto o null si no se encuentra
  }

  /**
   * Lista todas las materias de un programa y semestre específicos.
   * ESTA ES LA FUNCIÓN CLAVE QUE SOLUCIONA TU PROBLEMA.
   */
  async findByProgramAndSemester(programId: number, semester: number) {
    return this.prisma.subject.findMany({
      where: {
        programId,
        semester,
      },
      orderBy: {
        name: 'asc',
      },
    });
  }

  /**
   * Obtiene los créditos de una materia específica.
   */
  async getCredits(subjectId: number) {
    const subject = await this.prisma.subject.findUnique({
      where: { id: subjectId },
      select: { credits: true },
    });
    return subject?.credits ?? null;
  }

  /**
   * Busca una materia por su código (ej. 'AD004').
   * Es case-insensitive para más robustez.
   */
  async findByCode(code: string) {
    const needle = (code ?? '').toString().trim();
    if (!needle) return null;

    return this.prisma.subject.findFirst({
      where: {
        code: {
          equals: needle,
          mode: 'insensitive', // 'default' (sensible a mayús) o 'insensitive'
        },
      },
    });
  }

  /**
   * Lista todas las materias de la base de datos.
   */
  async findAll() {
    return this.prisma.subject.findMany({
      orderBy: [
        { programId: 'asc' },
        { semester: 'asc' },
        { name: 'asc' },
      ],
    });
  }

  /**
   * Combina datos reales de las materias con conteos (stats) desde Prisma.
   * Ya no necesita el mock, consulta todo desde la DB.
   */
  async findAllWithStats(programId?: number) {
    const whereClause = programId ? { programId } : {};

    const subjectsWithStats = await this.prisma.subject.findMany({
      where: whereClause,
      include: {
        _count: {
          select: {
            questions: true,
            results: true,
            attempts: true,
          },
        },
      },
      orderBy: [{ semester: 'asc' }, { name: 'asc' }],
    });

    // Mapeamos para que el formato de salida sea el mismo que tenías
    return subjectsWithStats.map((s) => {
      const { _count, ...subjectData } = s; // Separa el subject del _count
      return {
        ...subjectData, // id, name, code, credits, semester, etc.
        questionsCount: _count?.questions ?? 0,
        resultsCount: _count?.results ?? 0,
        attemptsCount: _count?.attempts ?? 0,
      };
    });
  }
}