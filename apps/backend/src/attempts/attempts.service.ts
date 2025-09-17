// apps/backend/src/attempts/attempts.service.ts
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { StartAttemptDto, StartAttemptResDto } from './dto/start-attempt.dto';
import { SubmitAttemptDto } from './dto/submit-attempt.dto';
import { SubmitAttemptResDto } from './dto/submit-attempt.res';
import { SubjectProgressResDto } from './dto/progress.res';

@Injectable()
export class AttemptsService {
  constructor(private readonly prisma: PrismaService) {}

  async startAttempt(userId: number, dto: StartAttemptDto): Promise<StartAttemptResDto> {
    const { subjectId, block } = dto;

    const subject = await this.prisma.subject.findUnique({ where: { id: subjectId } });
    if (!subject) throw new NotFoundException('Materia no encontrada');

    // Rechaza si ya existe (1 intento por racha)
    const existing = await this.prisma.attempt.findUnique({
      where: { userId_subjectId_block: { userId, subjectId, block } },
    });
    if (existing) {
      throw new BadRequestException('Ya existe un intento para esta racha.');
    }

    const attempt = await this.prisma.attempt.create({
      data: { userId, subjectId, block, status: 'IN_PROGRESS', total: 6 },
    });

    return {
      attemptId: attempt.id,
      subjectId: attempt.subjectId,
      block: attempt.block,
      status: attempt.status as any,
      total: attempt.total,
      startedAt: attempt.startedAt.toISOString(),
    };
  }

  private arraysEqual(a: unknown[], b: unknown[]) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      if (a[i] !== b[i]) return false;
    }
    return true;
  }

  async submitAttempt(userId: number, attemptId: number, dto: SubmitAttemptDto): Promise<SubmitAttemptResDto> {
    const attempt = await this.prisma.attempt.findUnique({ where: { id: attemptId } });
    if (!attempt || attempt.userId !== userId) throw new NotFoundException('Intento no encontrado');
    if (attempt.status !== 'IN_PROGRESS') throw new BadRequestException('Este intento ya fue finalizado');

    // Trae las 6 preguntas de esa racha
    const questions = await this.prisma.question.findMany({
      where: { subjectId: attempt.subjectId, block: attempt.block },
      select: { id: true, type: true, answer: true },
    });

    const mapItem = new Map(dto.items.map(i => [i.questionId, i]));
    let correctCount = 0;
    const perQuestion: { questionId: number; isCorrect: boolean; timeMs: number }[] = [];
    const qaRows: {
      attemptId: number; questionId: number; answerGiven: any; isCorrect: boolean; timeMs: number;
    }[] = [];

    for (const q of questions) {
      const item = mapItem.get(q.id);
      if (!item) {
        // no contestada -> incorrecta
        perQuestion.push({ questionId: q.id, isCorrect: false, timeMs: 0 });
        qaRows.push({
          attemptId: attempt.id,
          questionId: q.id,
          answerGiven: null,
          isCorrect: false,
          timeMs: 0,
        });
        continue;
      }

      let isCorrect = false;
      try {
        if (q.type === 'INTERACTIVE') {
          // guardamos la respuesta correcta como JSON string en DB; parseamos
          const expected = JSON.parse(q.answer) as unknown[];
          const given = Array.isArray(item.answerGiven) ? item.answerGiven : [item.answerGiven];
          isCorrect = this.arraysEqual(expected, given);
        } else {
          // MULTIPLE_CHOICE o CASE_STUDY: comparamos string
          const expected = q.answer;
          const given = Array.isArray(item.answerGiven) ? item.answerGiven.join(',') : String(item.answerGiven);
          isCorrect = expected === given;
        }
      } catch {
        isCorrect = false;
      }

      if (isCorrect) correctCount += 1;

      perQuestion.push({ questionId: q.id, isCorrect, timeMs: item.timeMs ?? 0 });
      qaRows.push({
        attemptId: attempt.id,
        questionId: q.id,
        answerGiven: item.answerGiven,
        isCorrect,
        timeMs: item.timeMs ?? 0,
      });
    }

    // guarda respuestas
    await this.prisma.questionAttempt.createMany({ data: qaRows });

    const updated = await this.prisma.attempt.update({
      where: { id: attempt.id },
      data: {
        status: 'FINISHED',
        finishedAt: new Date(),
        score: correctCount,
        timedOut: false,
      },
    });

    return {
      attemptId: updated.id,
      status: updated.status as any,
      total: updated.total,
      correctCount,
      score: correctCount,
      timedOut: updated.timedOut,
      finishedAt: updated.finishedAt?.toISOString() || new Date().toISOString(),
      perQuestion,
    };
  }

  async getSubjectProgress(userId: number, subjectId: number): Promise<SubjectProgressResDto> {
    // rachas posibles (bloques con exactamente 6 preguntas)
    const groups = await this.prisma.question.groupBy({
      by: ['block'],
      where: { subjectId },
      _count: { _all: true },
    });
    const totalRachas = groups.filter(g => g._count._all === 6).length;

    const finished = await this.prisma.attempt.findMany({
      where: { userId, subjectId, status: 'FINISHED' },
      select: { block: true, score: true, total: true },
    });

    const completedRachas = finished.length;
    const completedBlocks = finished.map(f => f.block);
    const subjectScore = finished.reduce((a, b) => a + b.score, 0);
    const subjectTotal = finished.reduce((a, b) => a + b.total, 0);
    const passed = subjectTotal > 0 ? subjectScore / subjectTotal >= 0.6 : false;

    return { subjectId, totalRachas, completedRachas, completedBlocks, subjectScore, subjectTotal, passed };
  }
}
