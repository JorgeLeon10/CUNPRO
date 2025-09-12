//backend/src/questions/questions.service.ts
import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class QuestionsService {
  constructor(private readonly prisma: PrismaService) {}
  async blocksForSubject(subjectId: number) {
  // cuenta preguntas por bloque
  const rows = await this.prisma.question.groupBy({
    by: ['block'],
    where: { subjectId },
    _count: { _all: true },
    orderBy: { block: 'asc' },
  });
  // regresa solo bloques completos (6 preguntas)
  return rows.filter(r => r._count._all === 6).map(r => r.block);
}

  async bySubjectAndBlock(subjectId: number, block: number) {
    if (!subjectId || !block) throw new BadRequestException('subjectId y block son requeridos');

    const subject = await this.prisma.subject.findUnique({ where: { id: subjectId } });
    if (!subject) throw new BadRequestException('Materia no encontrada');

    const items = await this.prisma.question.findMany({
      where: { subjectId, block },
      orderBy: [{ type: 'asc' }, { id: 'asc' }],
    });

    if (items.length !== 6) {
      throw new BadRequestException(
        `Racha incompleta: subjectId=${subjectId} block=${block} tiene ${items.length}/6.`
      );
    }

    return { subject: { id: subject.id, name: subject.name, credits: subject.credits }, block, items };

    
  }
}
// apps/backend/src/questions/questions.controller.ts