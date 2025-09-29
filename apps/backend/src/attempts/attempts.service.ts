import {
  Injectable,
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { StartAttemptDto } from './dto/start-attempt.dto';
import { SubmitAttemptDto, AnswerGiven } from './dto/submit-attempt.dto';
import { AnswerOneDto } from './dto/answer-one.dto';

/** Respuesta mínima del estado de intento (para reanudar y avanzar) */
type AttemptStateRes = {
  attemptId: number;
  status: 'IN_PROGRESS' | 'FINISHED' | 'TIMED_OUT';
  total: number;
  currentIndex: number;
  questionId: number | null;
  question: { id: number; text: string; type: any; options: any } | null;

  // Nuevos campos
  subjectId: number;
  block: number;
  uiTemplate: 'P1' | 'P2' | 'P3';
};

/** ⭐️ Resumen de resultados de un intento */
export type AttemptSummaryRes = {
  attemptId: number;
  subjectId: number;
  block: number;
  total: number;
  correctCount: number;
  score: number; // normalmente = correctCount
  timedOut: boolean;
  startedAt: string;
  finishedAt: string | null;
  durationMs: number; // (finishedAt - startedAt) o suma de timeMs si falta finishedAt
  perQuestion: { questionId: number; isCorrect: boolean; timeMs: number }[];
};

@Injectable()
export class AttemptsService {
  constructor(private readonly prisma: PrismaService) {}

  /** crea (o devuelve) el intento único por usuario/materia/bloque */
  async startAttempt(userId: number, dto: StartAttemptDto) {
    const { subjectId, block } = dto;

    const existing = await this.prisma.attempt.findUnique({
      where: { userId_subjectId_block: { userId, subjectId, block } },
    });

    if (existing) {
      if (existing.status !== 'IN_PROGRESS') {
        throw new ForbiddenException('Ya presentaste esta racha.');
      }

      // BACKFILL si el intento viejo no tiene questionOrder/total
      const hasOrder =
        Array.isArray(existing.questionOrder as any) &&
        (existing.questionOrder as any[]).length > 0;

      if (!hasOrder) {
        const qIds = await this.prisma.question.findMany({
          where: { subjectId, block },
          select: { id: true },
          orderBy: { id: 'asc' },
        });
        const order = qIds.map((q) => q.id);
        const total = qIds.length;

        const updated = await this.prisma.attempt.update({
          where: { id: existing.id },
          data: {
            questionOrder: order as unknown as object,
            total,
            currentIndex: existing.currentIndex ?? 0,
          },
        });
        return this.toStartRes(updated);
      }

      return this.toStartRes(existing);
    }

    // Conteo real de preguntas (ya no exigimos 6 exactas)
    const qCount = await this.prisma.question.count({ where: { subjectId, block } });
    if (qCount === 0) throw new NotFoundException('No hay preguntas para este bloque.');

    // Orden determinístico (cámbialo a random si quieres)
    const qIds = await this.prisma.question.findMany({
      where: { subjectId, block },
      select: { id: true },
      orderBy: { id: 'asc' },
    });
    const order = qIds.map((q) => q.id);

    const attempt = await this.prisma.attempt.create({
      data: {
        userId,
        subjectId,
        block,
        status: 'IN_PROGRESS',
        total: qCount,
        questionOrder: order as unknown as object,
        currentIndex: 0,
      },
    });

    return this.toStartRes(attempt);
  }

  /** envía respuestas de la racha (batch legacy) */
  async submitAttempt(userId: number, attemptId: number, body: SubmitAttemptDto) {
    const attempt = await this.prisma.attempt.findUnique({
      where: { id: attemptId },
    });
    if (!attempt) throw new NotFoundException('Intento no encontrado.');
    if (attempt.userId !== userId) throw new ForbiddenException();
    if (attempt.status !== 'IN_PROGRESS') {
      throw new BadRequestException('Este intento ya fue terminado.');
    }

    // Traer respuestas correctas
    const qIds = body.items.map((i) => i.questionId);
    const questions = await this.prisma.question.findMany({
      where: { id: { in: qIds } },
      select: { id: true, answer: true, type: true, options: true },
    });
    const byId = new Map(questions.map((q) => [q.id, q]));

    // Calificación
    const perQuestion: { questionId: number; isCorrect: boolean; timeMs: number }[] = [];
    let correctCount = 0;

    const toStrArr = (v: unknown): string[] => {
      if (Array.isArray(v)) return v.map(String);
      if (typeof v === 'string') return [v];
      return [];
    };
    const arraysEqual = (a: string[], b: string[]) =>
      a.length === b.length && a.every((x, i) => x === b[i]);

    for (const it of body.items) {
      const q = byId.get(it.questionId);
      if (!q) continue;

      const correct = toStrArr(q.answer);
      const given = toStrArr(it.answerGiven as AnswerGiven);
      const isCorrect =
        q.type === 'INTERACTIVE' || q.type === 'CASE_STUDY'
          ? arraysEqual(given, correct)
          : (given[0] ?? '') === (correct[0] ?? '');

      if (isCorrect) correctCount++;
      perQuestion.push({
        questionId: it.questionId,
        isCorrect,
        timeMs: Math.max(0, Math.round(it.timeMs)),
      });
    }

    // Persistencia
    const ops: any[] = [];

    // Detalle por pregunta
    const prismaAny = this.prisma as any;
    if (prismaAny.attemptItem?.createMany) {
      ops.push(
        prismaAny.attemptItem.createMany({
          data: body.items.map((it) => ({
            attemptId: attempt.id,
            questionId: it.questionId,
            answerGiven: it.answerGiven as unknown as object,
            isCorrect:
              perQuestion.find((p) => p.questionId === it.questionId)?.isCorrect ?? false,
            timeMs: Math.max(0, Math.round(it.timeMs)),
          })),
        }),
      );
    }

    // Cerrar intento
    ops.push(
      this.prisma.attempt.update({
        where: { id: attempt.id },
        data: {
          status: 'FINISHED',
          score: correctCount,
          finishedAt: new Date(),
          timedOut: false,
        },
      }),
    );

    await this.prisma.$transaction(ops);

    const updated = await this.prisma.attempt.findUnique({ where: { id: attempt.id } });

    return {
      attemptId: updated!.id,
      status: updated!.status as 'FINISHED',
      total: updated!.total,
      correctCount,
      score: updated!.score,
      timedOut: updated!.timedOut ?? false,
      finishedAt: updated!.finishedAt?.toISOString() ?? new Date().toISOString(),
      perQuestion,
    };
  }

  /** progreso por materia para el usuario */
  async getSubjectProgress(userId: number, subjectId: number) {
    const blocksRaw = await this.prisma.question.findMany({
      where: { subjectId },
      distinct: ['block'],
      select: { block: true },
      orderBy: { block: 'asc' },
    });
    const totalRachas = blocksRaw.length;

    const attempts = await this.prisma.attempt.findMany({
      where: { userId, subjectId, status: { in: ['FINISHED', 'TIMED_OUT'] } },
      orderBy: { block: 'asc' },
    });
    const completedBlocks = attempts.map((a) => a.block);
    const completedRachas = attempts.length;

    const subjectScore = attempts.reduce((acc, a) => acc + (a.score ?? 0), 0);
    const subjectTotal = attempts.reduce((acc, a) => acc + (a.total ?? 0), 0);

    const passed = subjectTotal > 0 ? subjectScore / subjectTotal >= 0.6 : false;

    return {
      subjectId,
      totalRachas,
      completedRachas,
      completedBlocks,
      subjectScore,
      subjectTotal,
      passed,
    };
  }

  // === estado actual (reanudar) ===
  async getState(userId: number, attemptId: number): Promise<AttemptStateRes> {
    const a = await this.prisma.attempt.findUnique({
      where: { id: attemptId },
      include: {
        subject: { select: { uiTemplate: true } },
      },
    });
    if (!a) throw new NotFoundException('Intento no encontrado.');
    if (a.userId !== userId) throw new ForbiddenException();

    // Backfill del orden si hiciera falta
    let order = (a.questionOrder as number[]) ?? [];
    if (!Array.isArray(order) || order.length === 0) {
      const qIds = await this.prisma.question.findMany({
        where: { subjectId: a.subjectId, block: a.block },
        select: { id: true },
        orderBy: { id: 'asc' },
      });
      order = qIds.map((q) => q.id);
      await this.prisma.attempt.update({
        where: { id: a.id },
        data: {
          questionOrder: order as unknown as object,
          total: qIds.length,
          currentIndex: a.currentIndex ?? 0,
        },
      });
    }

    const idx = a.currentIndex ?? 0;
    const qId = order[idx] ?? null;

    let question: any = null;
    if (qId) {
      question = await this.prisma.question.findUnique({
        where: { id: qId },
        select: { id: true, text: true, type: true, options: true },
      });
    }

    return {
      attemptId: a.id,
      status: a.status as any,
      total: a.total,
      currentIndex: idx,
      questionId: qId,
      question,
      subjectId: a.subjectId,
      block: a.block,
      uiTemplate: (a.subject?.uiTemplate ?? 'P1') as 'P1' | 'P2' | 'P3',
    };
  }

  // === responder 1 pregunta y avanzar ===
  async answerOne(
    userId: number,
    attemptId: number,
    dto: AnswerOneDto,
  ): Promise<AttemptStateRes> {
    const a = await this.prisma.attempt.findUnique({
      where: { id: attemptId },
      include: {
        subject: { select: { uiTemplate: true } },
      },
    });
    if (!a) throw new NotFoundException('Intento no encontrado.');
    if (a.userId !== userId) throw new ForbiddenException();
    if (a.status !== 'IN_PROGRESS') {
      throw new BadRequestException('Este intento ya no está en progreso.');
    }

    // Orden/índice y BACKFILL si hace falta
    let order = (a.questionOrder as number[]) ?? [];
    let idx = a.currentIndex ?? 0;

    if (!Array.isArray(order) || !order[idx]) {
      const qIds = await this.prisma.question.findMany({
        where: { subjectId: a.subjectId, block: a.block },
        select: { id: true },
        orderBy: { id: 'asc' },
      });
      order = qIds.map((q) => q.id);
      await this.prisma.attempt.update({
        where: { id: a.id },
        data: {
          questionOrder: order as unknown as object,
          total: qIds.length,
          currentIndex: idx,
        },
      });
    }

    const expectedId = order[idx];
    if (!expectedId) throw new BadRequestException('No hay pregunta esperada en este paso.');
    if (dto.questionId !== expectedId) {
      throw new BadRequestException('La pregunta no corresponde al paso actual.');
    }

    // Traer pregunta y evaluar
    const q = await this.prisma.question.findUnique({
      where: { id: expectedId },
      select: { id: true, type: true, answer: true },
    });
    if (!q) throw new NotFoundException('Pregunta no encontrada.');

    const toStrArr = (v: unknown): string[] => {
      if (Array.isArray(v)) return v.map(String);
      if (typeof v === 'string') return [v];
      return [];
    };
    const arraysEqual = (a1: string[], a2: string[]) =>
      a1.length === a2.length && a1.every((x, i) => x === a2[i]);

    const correct = toStrArr(q.answer);
    const given = toStrArr(dto.answerGiven);
    const isCorrect =
      q.type === 'INTERACTIVE' || q.type === 'CASE_STUDY'
        ? arraysEqual(given, correct)
        : (given[0] ?? '') === (correct[0] ?? '');

    // Guardar AttemptItem
    await this.prisma.attemptItem.create({
      data: {
        attemptId: a.id,
        questionId: expectedId,
        answerGiven: dto.answerGiven as object,
        isCorrect,
        timeMs: Math.max(0, Math.round(dto.timeMs ?? 0)),
      },
    });

    const nextIndex = idx + 1;

    // ¿terminó?
    if (nextIndex >= a.total) {
      const correctCount = await this.prisma.attemptItem.count({
        where: { attemptId: a.id, isCorrect: true },
      });

      const updated = await this.prisma.attempt.update({
        where: { id: a.id },
        data: {
          currentIndex: nextIndex,
          status: 'FINISHED',
          finishedAt: new Date(),
          score: correctCount,
        },
      });

      return {
        attemptId: updated.id,
        status: updated.status as any,
        total: updated.total,
        currentIndex: updated.currentIndex,
        questionId: null,
        question: null,
        subjectId: updated.subjectId,
        block: updated.block,
        uiTemplate: (a.subject?.uiTemplate ?? 'P1') as 'P1' | 'P2' | 'P3',
      };
    }

    // Avanza y devuelve la siguiente
    const updated = await this.prisma.attempt.update({
      where: { id: a.id },
      data: { currentIndex: nextIndex },
    });

    const nextQId = order[nextIndex];
    const nextQ = await this.prisma.question.findUnique({
      where: { id: nextQId },
      select: { id: true, text: true, type: true, options: true },
    });

    return {
      attemptId: updated.id,
      status: updated.status as any,
      total: updated.total,
      currentIndex: updated.currentIndex,
      questionId: nextQId ?? null,
      question: nextQ ?? null,
      subjectId: updated.subjectId,
      block: updated.block,
      uiTemplate: (a.subject?.uiTemplate ?? 'P1') as 'P1' | 'P2' | 'P3',
    };
  }

  /** ⭐️ Resumen por id de intento */
  async getAttemptSummary(userId: number, attemptId: number): Promise<AttemptSummaryRes> {
    const a = await this.prisma.attempt.findUnique({ where: { id: attemptId } });
    if (!a) throw new NotFoundException('Intento no encontrado.');
    if (a.userId !== userId) throw new ForbiddenException();

    const items = await this.prisma.attemptItem.findMany({
      where: { attemptId: a.id },
      select: { questionId: true, isCorrect: true, timeMs: true },
      orderBy: { questionId: 'asc' },
    });

    const correctCount = items.filter((i) => i.isCorrect).length;
    const startedAtIso = a.startedAt?.toISOString() ?? new Date().toISOString();
    const finishedAtIso = a.finishedAt ? a.finishedAt.toISOString() : null;

    const durationMs =
      a.startedAt && a.finishedAt
        ? Math.max(0, a.finishedAt.getTime() - a.startedAt.getTime())
        : items.reduce((acc, it) => acc + Math.max(0, it.timeMs ?? 0), 0);

    return {
      attemptId: a.id,
      subjectId: a.subjectId,
      block: a.block,
      total: a.total ?? items.length,
      correctCount,
      score: a.score ?? correctCount,
      timedOut: a.timedOut ?? false,
      startedAt: startedAtIso,
      finishedAt: finishedAtIso,
      durationMs,
      perQuestion: items.map((it) => ({
        questionId: it.questionId,
        isCorrect: it.isCorrect,
        timeMs: Math.max(0, it.timeMs ?? 0),
      })),
    };
  }

  /** ⭐️ Último intento finalizado por materia (para “Resultados recientes”) */
  async getLastAttemptSummary(userId: number, subjectId: number): Promise<AttemptSummaryRes> {
    const latest = await this.prisma.attempt.findFirst({
      where: {
        userId,
        subjectId,
        status: { in: ['FINISHED', 'TIMED_OUT'] },
      },
      orderBy: [
        { finishedAt: 'desc' },
        { startedAt: 'desc' },
        { id: 'desc' },
      ],
    });

    if (!latest) {
      throw new NotFoundException('Aún no hay intentos finalizados para esta materia.');
    }

    // Reutiliza el método de resumen por id
    return this.getAttemptSummary(userId, latest.id);
  }

  /** respuesta estándar de inicio */
  private toStartRes(a: {
    id: number;
    subjectId: number;
    block: number;
    status: string;
    total: number;
    startedAt: Date;
  }) {
    return {
      attemptId: a.id,
      subjectId: a.subjectId,
      block: a.block,
      status: 'IN_PROGRESS' as const,
      total: a.total,
      startedAt: a.startedAt.toISOString(),
    };
  }
}
