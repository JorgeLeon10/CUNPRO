import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class QuestionsService {
  constructor(private readonly prisma: PrismaService) {}

  async blocksForSubject(subjectId: number) {
    const rows = await this.prisma.question.groupBy({
      by: ['block'],
      where: { subjectId },
      _count: { _all: true },
      orderBy: { block: 'asc' },
    });
    // Solo rachas completas de 6
    return rows.filter((r) => r._count._all === 6).map((r) => r.block);
  }

  /** ❗️Sanitiza: NO envía 'answer' */
  async bySubjectAndBlock(subjectId: number, block: number) {
    if (!subjectId || !block) {
      throw new BadRequestException('subjectId y block son requeridos');
    }

    const subject = await this.prisma.subject.findUnique({
      where: { id: subjectId },
      select: { id: true, name: true, credits: true, uiTemplate: true },
    });
    if (!subject) throw new BadRequestException('Materia no encontrada');

    const items = await this.prisma.question.findMany({
      where: { subjectId, block },
      orderBy: [{ type: 'asc' }, { id: 'asc' }],
      // ⛔️ sin 'answer'
      select: {
        id: true,
        text: true,
        type: true,
        options: true,
        // Agrega aquí otros campos públicos si existen:
        // context: true,
        // mediaUrl: true,
      },
    });

    if (items.length !== 6) {
      throw new BadRequestException(
        `Racha incompleta: subjectId=${subjectId} block=${block} tiene ${items.length}/6.`,
      );
    }

    return {
      subject: {
        id: subject.id,
        name: subject.name,
        credits: subject.credits,
        uiTemplate: subject.uiTemplate,
      },
      block,
      items,
    };
  }

  // Lista de materias por semestre (opcionalmente filtrando por programa)
  async getSubjectsBySemester(semester: number, programId?: number) {
    return this.prisma.subject.findMany({
      where: { semester, ...(programId ? { programId } : {}) },
      select: {
        id: true,
        name: true,
        code: true,
        credits: true,
        semester: true,
        uiTemplate: true,
      },
      orderBy: { name: 'asc' },
    });
  }

  async getSemestersSummary(programId: number) {
    const program = await this.prisma.program.findUnique({ where: { id: programId } });
    if (!program) throw new NotFoundException(`El programa con id ${programId} no fue encontrado.`);

    const subjectsBySemester = await this.prisma.subject.groupBy({
      by: ['semester'],
      where: { programId },
      _count: { _all: true },
      orderBy: { semester: 'asc' },
    });

    const allSemesters = Array.from({ length: program.totalSemesters }, (_, i) => i + 1);

    return allSemesters.map((n) => {
      const row = subjectsBySemester.find((s) => s.semester === n);
      return {
        id: n,
        title: `Semestre ${n}`,
        totalSubjects: row?._count._all || 0,
        completedSubjects: 0,
      };
    });
  }
}
