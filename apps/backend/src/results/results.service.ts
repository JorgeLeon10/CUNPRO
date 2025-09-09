import { Injectable, BadRequestException } from '@nestjs/common';
import { CreateResultDto } from './dto/create-result.dto';

type Attempt = {
  id: string;
  userId: string;
  moduleId: string;
  answers: any[];
  score: number;
  passed: boolean;
  timeSeconds?: number;
  createdAt: Date;
};

@Injectable()
export class ResultsService {
  private attempts: Attempt[] = [];
  private MAX_ATTEMPTS_PER_MODULE = 3;
  private PASSING_SCORE = 70;

  create(dto: CreateResultDto) {
    // 1. Verificar intentos previos
    const userAttemptsForModule = this.attempts.filter(
      (a) => a.userId === dto.userId && a.moduleId === dto.moduleId,
    );
    if (userAttemptsForModule.length >= this.MAX_ATTEMPTS_PER_MODULE) {
      throw new BadRequestException(
        `Has alcanzado el límite de ${this.MAX_ATTEMPTS_PER_MODULE} intentos para este módulo.`,
      );
    }

    // 2. Crear intento
    const attempt: Attempt = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      userId: dto.userId,
      moduleId: dto.moduleId,
      answers: dto.answers ?? [],
      score: dto.score,
      passed: dto.score >= this.PASSING_SCORE,
      timeSeconds: dto.timeSeconds,
      createdAt: new Date(),
    };

    // 3. Guardar en memoria
    this.attempts.push(attempt);
    return attempt;
  }

  getUserHistory(userId: string) {
    return this.attempts
      .filter((a) => a.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  // 👇 Nuevo método de progreso por materia
  getSubjectProgress(
    userId: string,
    subjectModules: Array<{ id: string; name: string }>,
  ) {
    const total = subjectModules.length || 1;

    const byModule = subjectModules.map((m) => {
      const attempts = this.attempts.filter(
        (a) => a.userId === userId && a.moduleId === m.id,
      );
      const bestScore =
        attempts.length > 0 ? Math.max(...attempts.map((a) => a.score)) : null;
      return {
        moduleId: m.id,
        moduleName: m.name,
        attempts: attempts.length,
        bestScore,
        passed: bestScore !== null ? bestScore >= this.PASSING_SCORE : false,
        started: attempts.length > 0,
      };
    });

    const startedCount = byModule.filter((x) => x.started).length;
    const passedCount = byModule.filter((x) => x.passed).length;

    return {
      totalModules: total,
      startedModules: startedCount,
      passedModules: passedCount,
      completionPercent: Math.round((startedCount / total) * 100),
      passedPercent: Math.round((passedCount / total) * 100),
      modules: byModule,
    };
  }
}
