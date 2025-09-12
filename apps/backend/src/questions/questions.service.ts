import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class QuestionsService {
  constructor(private readonly prisma: PrismaService) {}

  async bySubjectAndBlock(subjectId: number, block: number) {
    if (!subjectId || !block) throw new BadRequestException('subjectId y block son requeridos');

    const subject = await this.prisma.subject.findUnique({ where: { id: subjectId }});
    if (!subject) throw new BadRequestException('Materia no encontrada');

    const items = await this.prisma.question.findMany({
      where: { subjectId, block },
      orderBy: [{ type: 'asc' }, { id: 'asc' }],
    });

    if (items.length !== 6) {
      throw new BadRequestException(
        `Racha incompleta: subjectId=${subjectId} block=${block} tiene ${items.length}/6. Revisa el seed.`
      );
    }

    return { subject: { id: subject.id, name: subject.name, credits: subject.credits }, block, items };
  }
}
