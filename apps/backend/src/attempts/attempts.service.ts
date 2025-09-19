import { Injectable, BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { StartAttemptDto } from './dto/start-attempt.dto';
import { SubmitAttemptDto, AnswerGiven } from './dto/submit-attempt.dto';

@Injectable()
export class AttemptsService {
  constructor(private readonly prisma: PrismaService) {}

  /** crea (o devuelve) el intento único por usuario/materia/bloque */
  async startAttempt(userId: number, dto: StartAttemptDto) {
    const { subjectId, block } = dto;

    // ¿ya existe finalizado?
    const existing = await this.prisma.attempt.findUnique({
      where: { userId_subjectId_block: { userId, subjectId, block } },
    });

    if (existing) {
      if (existing.status !== 'IN_PROGRESS') {
        throw new ForbiddenException('Ya presentaste esta racha.');
      }
      return this.toStartRes(existing);
    }

    // contar preguntas del bloque
    const qs = await this.prisma.question.findMany({
      where: { subjectId, block },
      select: { id: true },
    });
    if (!qs.length) {
      throw new NotFoundException('No hay preguntas para este bloque.');
    }

    const attempt = await this.prisma.attempt.create({
      data: {
        userId,
        subjectId,
        block,
        status: 'IN_PROGRESS',
        total: qs.length,
      },
    });

    return this.toStartRes(attempt);
  }

 /** envía respuestas de la racha */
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

  // === Persistencia ===
  const ops: any[] = [];

  // 1) Guardar detalle por pregunta SOLO si ya existe el modelo en Prisma.
  //    Más adelante cambia "attemptItem" por el nombre real (p.ej. result/attemptAnswer) y quita el "as any".
  const prismaAny = this.prisma as any;
  if (prismaAny.attemptItem?.createMany) {
    ops.push(
      prismaAny.attemptItem.createMany({
        data: body.items.map((it) => ({
          attemptId: attempt.id,
          questionId: it.questionId,
          answerGiven: it.answerGiven as unknown as object,
          isCorrect: perQuestion.find((p) => p.questionId === it.questionId)?.isCorrect ?? false,
          timeMs: Math.max(0, Math.round(it.timeMs)),
        })),
      }),
    );
  }

  // 2) Cerrar intento (tu modelo no tiene "correctCount", así que no lo escribimos)
  ops.push(
    this.prisma.attempt.update({
      where: { id: attempt.id },
      data: {
        status: 'FINISHED',
        // en tu schema sí existe 'score', 'finishedAt' y 'timedOut'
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
    correctCount, // 👈 lo devolvemos aunque no esté en DB (tu front lo usa)
    score: updated!.score,
    timedOut: updated!.timedOut ?? false,
    finishedAt: updated!.finishedAt?.toISOString() ?? new Date().toISOString(),
    perQuestion,
  };
}


  /** progreso por materia para el usuario */
  async getSubjectProgress(userId: number, subjectId: number) {
    // total de rachas (bloques) según preguntas
    const blocksRaw = await this.prisma.question.findMany({
      where: { subjectId },
      distinct: ['block'],
      select: { block: true },
      orderBy: { block: 'asc' },
    });
    const totalRachas = blocksRaw.length;

    // attempts del usuario en esa materia
    const attempts = await this.prisma.attempt.findMany({
      where: { userId, subjectId, status: { in: ['FINISHED', 'TIMED_OUT'] } },
      orderBy: { block: 'asc' },
    });
    const completedBlocks = attempts.map(a => a.block);
    const completedRachas = attempts.length;

    const subjectScore = attempts.reduce((acc, a) => acc + (a.score ?? 0), 0);
    const subjectTotal = attempts.reduce((acc, a) => acc + (a.total ?? 0), 0);

    // criterio de aprobado (ej. 60%). Ajusta si quieres desde .env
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

  private toStartRes(a: { id: number; subjectId: number; block: number; status: string; total: number; startedAt: Date; }) {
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
