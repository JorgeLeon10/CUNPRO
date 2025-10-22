import {
  Injectable,
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ResultsService } from '../results/results.service';
import { StartAttemptDto } from './dto/start-attempt.dto';
import { AnswerOneDto } from './dto/answer-one.dto';
import { Question, QuestionType, AttemptStatus } from '@prisma/client';

type AttemptStateRes = {
  attemptId: number;
  status: 'IN_PROGRESS' | 'FINISHED' | 'TIMED_OUT';
  total: number;
  currentIndex: number;
<<<<<<< HEAD
=======
  questionId: number | null; // 👈 NUEVO
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
  question: { id: number; text: string | null; type: any; options: any } | null;
  subjectId: number;
  block: number;
  uiTemplate: 'P1' | 'P2' | 'P3';
};

@Injectable()
export class AttemptsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly resultsService: ResultsService,
  ) {}

  async startAttempt(userId: number, dto: StartAttemptDto) {
    const { subjectId, block } = dto;
    const existing = await this.prisma.attempt.findUnique({
      where: { userId_subjectId_block: { userId, subjectId, block } },
    });

    if (existing) {
      if (existing.status !== 'IN_PROGRESS') {
        throw new ForbiddenException('Ya presentaste esta racha.');
      }
      return this.toStartRes(existing);
    }

    const qCount = await this.prisma.question.count({ where: { subjectId, block } });
    if (qCount === 0) throw new NotFoundException('No hay preguntas para este bloque.');

    const qIds = await this.prisma.question.findMany({
      where: { subjectId, block },
      select: { id: true },
      orderBy: { id: 'asc' },
    });
    const order = qIds.map((q) => q.id);

    const attempt = await this.prisma.attempt.create({
      data: {
        userId, subjectId, block, status: 'IN_PROGRESS',
        total: qCount, questionOrder: order as any, currentIndex: 0,
      },
    });

    return this.toStartRes(attempt);
  }

  async getState(userId: number, attemptId: number): Promise<AttemptStateRes> {
    // Usamos el helper para evitar repetir código
    const attempt = await this.findAndValidateAttempt(userId, attemptId);
    
    const order = (attempt.questionOrder as number[]) ?? [];
    const idx = attempt.currentIndex ?? 0;
    const qId = order[idx] ?? null;

    let question: any = null;
    if (qId && attempt.status === 'IN_PROGRESS') {
      question = await this.prisma.question.findUnique({
        where: { id: qId },
        select: { id: true, text: true, type: true, options: true },
      });
    }

    return {
<<<<<<< HEAD
      attemptId: attempt.id, status: attempt.status as any, total: attempt.total,
      currentIndex: idx, question, subjectId: attempt.subjectId, block: attempt.block,
=======
      attemptId: attempt.id,
      status: attempt.status as any,
      total: attempt.total,
      currentIndex: idx,
      questionId: question?.id ?? null,   // 👈 agrega esta línea
      question,
      subjectId: attempt.subjectId,
      block: attempt.block,
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
      uiTemplate: (attempt.subject?.uiTemplate ?? 'P1') as 'P1' | 'P2' | 'P3',
    };
  }
  
  async answerOne(userId: number, attemptId: number, dto: AnswerOneDto): Promise<AttemptStateRes> {
    // Usamos el helper para evitar repetir código
    const attempt = await this.findAndValidateAttempt(userId, attemptId, { mustBeInProgress: true });

    const order = (attempt.questionOrder as number[]) ?? [];
    const idx = attempt.currentIndex ?? 0;
    const expectedId = order[idx];

    if (!expectedId || dto.questionId !== expectedId) {
      throw new BadRequestException('La pregunta no corresponde al paso actual.');
    }
    
    const question = await this.prisma.question.findUnique({
      where: { id: expectedId }, select: { id: true, type: true, answer: true },
    });
    if (!question) throw new NotFoundException('Pregunta no encontrada.');
    
    const isCorrect = this.evaluateAnswer(question, dto.answerGiven);

    await this.prisma.attemptItem.create({
      data: {
        attemptId: attempt.id, questionId: expectedId, answerGiven: dto.answerGiven as object,
        isCorrect, timeMs: Math.max(0, Math.round(dto.timeMs ?? 0)),
      },
    });

    const nextIndex = idx + 1;

    if (nextIndex >= attempt.total) {
      const blockScore = await this.calculateBlockScore(attemptId, order);
      const finishedAttempt = await this.prisma.attempt.update({
        where: { id: attempt.id },
        data: { currentIndex: nextIndex, status: 'FINISHED', finishedAt: new Date(), score: blockScore },
      });
      await this.resultsService.updateSubjectResult(userId, finishedAttempt.subjectId);
      return this.getState(userId, attempt.id);
    }

    await this.prisma.attempt.update({
      where: { id: attempt.id }, data: { currentIndex: nextIndex },
    });
    return this.getState(userId, attempt.id);
  }

  // Devolvemos la estructura completa que el frontend necesita ('subjectScore', 'passed', etc.).
  async getSubjectProgress(userId: number, subjectId: number) {
    const questionBlocks = await this.prisma.question.findMany({
      where: { subjectId }, distinct: ['block'], select: { block: true },
    });
    const totalRachas = questionBlocks.length;

    const finishedAttempts = await this.prisma.attempt.findMany({
      where: { userId, subjectId, status: 'FINISHED' },
    });
    const completedBlocks = finishedAttempts.map(a => a.block);
    const completedRachas = completedBlocks.length;

    const subjectScore = finishedAttempts.reduce((acc, a) => acc + (a.score ?? 0), 0);
    const subjectTotal = finishedAttempts.reduce((acc, a) => acc + (a.total ?? 0), 0); // O podrías usar finishedAttempts.length * 100
    const passed = subjectTotal > 0 ? (subjectScore / subjectTotal) >= 0.6 : false;

    return {
      subjectId, totalRachas, completedRachas, completedBlocks,
      subjectScore, subjectTotal, passed,
    };
  }

  // --- MÉTODOS PRIVADOS --- //
  
  // Se añade un método privado para no repetir el código de buscar y validar un intento.
  private async findAndValidateAttempt(
    userId: number | string, attemptId: number, options: { mustBeInProgress?: boolean } = {},
  ) {
    const attempt = await this.prisma.attempt.findUnique({
      where: { id: attemptId },
      include: { subject: { select: { uiTemplate: true } } },
    });

    if (!attempt) throw new NotFoundException('Intento no encontrado.');
    if (attempt.userId !== Number(userId)) {
      throw new ForbiddenException('No tienes permiso para acceder a este intento.');
    }
    if (options.mustBeInProgress && attempt.status !== 'IN_PROGRESS') {
      throw new BadRequestException('Este intento ya no está en progreso.');
    }
    return attempt;
  }
  
  // Ajuste 'toStartRes' para que devuelva todos los campos que el frontend espera.
  private toStartRes(a: { id: number; subjectId: number; block: number; total: number; startedAt: Date; }) {
    return {
      attemptId: a.id,
      subjectId: a.subjectId,
      block: a.block,
      status: 'IN_PROGRESS' as const,
      total: a.total,
      startedAt: a.startedAt.toISOString(),
    };
  }

  private evaluateAnswer(question: { type: string; answer: any }, answerGiven: any): boolean {
    const toStrArr = (v: unknown): string[] => {
      if (v == null) return [];
      if (Array.isArray(v)) return v.map(String).sort();
      return [String(v)];
    };
    const correct = toStrArr(question.answer);
    const given = toStrArr(answerGiven);
    if (correct.length !== given.length) return false;
    return correct.every((val, index) => val === given[index]);
  }

  private async calculateBlockScore(attemptId: number, questionOrder: number[]): Promise<number> {
    const allItems = await this.prisma.attemptItem.findMany({
      where: { attemptId }, select: { questionId: true, isCorrect: true },
    });
    const allQuestions = await this.prisma.question.findMany({
      where: { id: { in: questionOrder } }, select: { id: true, type: true },
    });
    const CASE_STUDY_WEIGHT = 0.5;
    const OTHER_WEIGHT = 0.5;
    const caseStudyQs = allQuestions.filter((q) => q.type === 'CASE_STUDY');
    const otherQs = allQuestions.filter((q) => q.type !== 'CASE_STUDY');
    const weightPerCaseStudyQ = caseStudyQs.length > 0 ? CASE_STUDY_WEIGHT / caseStudyQs.length : 0;
    const weightPerOtherQ = otherQs.length > 0 ? OTHER_WEIGHT / otherQs.length : 0;
    let weightedScore = 0;
    for (const item of allItems) {
      if (!item.isCorrect) continue;
      const question = allQuestions.find((q) => q.id === item.questionId);
      if (!question) continue;
      weightedScore += (question.type === 'CASE_STUDY') ? weightPerCaseStudyQ : weightPerOtherQ;
    }
    return Math.round(weightedScore * 100);
  }
<<<<<<< HEAD
}
=======

   /** Devuelve el resumen del último intento del usuario en la materia (o null si no hay) */
    async getLastAttemptSummary(userId: number, subjectId: number) {
    // ordena por finishedAt y luego por startedAt (o id si prefieres)
    const last = await this.prisma.attempt.findFirst({
      where: { userId, subjectId },
      orderBy: [
        { finishedAt: 'desc' },
        { startedAt: 'desc' }, // <- usa 'id' si no tienes startedAt
      ],
    });

    if (!last) return null;

    const items = await this.prisma.attemptItem.findMany({
      where: { attemptId: last.id },
      select: { questionId: true, isCorrect: true, timeMs: true },
    });

    const correctCount = items.filter(i => i.isCorrect).length;
    const durationMs =
      (last.finishedAt ? last.finishedAt.getTime() : Date.now()) -
      last.startedAt.getTime();

    return {
      attemptId: last.id,
      subjectId,
      block: last.block,
      total: last.total,
      correctCount,
      score:
        last.score ??
        Math.round((correctCount / Math.max(1, last.total ?? 0)) * 100),
      timedOut: last.status === 'TIMED_OUT',
      startedAt: last.startedAt.toISOString(),
      finishedAt: last.finishedAt ? last.finishedAt.toISOString() : null,
      durationMs,
      perQuestion: items.map(i => ({
        questionId: i.questionId,
        isCorrect: i.isCorrect,
        timeMs: i.timeMs ?? 0,
      })),
    };
  }
} 
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
