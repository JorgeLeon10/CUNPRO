// apps/backend/src/results/results.service.ts
import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateResultDto } from './dto/create-result.dto';

@Injectable()
export class ResultsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Crea/actualiza un "resultado" agregado por materia (tabla Result).
   * - Compat: si el DTO viene con moduleId, el controller ya lo mapea a subjectId.
   * - Guardamos/actualizamos el score en la tabla Result (única por user+subject).
   */
  async create(dto: CreateResultDto & { subjectId: number }) {
    const userId = Number(dto.userId);
    const subjectId = Number(dto.subjectId);
    if (!Number.isFinite(userId) || !Number.isFinite(subjectId)) {
      throw new BadRequestException('userId y subjectId deben ser numéricos');
    }

    // CAMBIO: Se elimina Math.round() y se asegura que el valor no exceda 100.
    const rawScore = Number(dto.totalScore ?? 0);
    const totalScore = Math.min(100, rawScore); // Limita el score a un máximo de 100

    // Result es único por (userId, subjectId)
    const res = await this.prisma.result.upsert({
      where: { userId_subjectId: { userId, subjectId } },
      update: { totalScore },
      create: { userId, subjectId, totalScore },
    });

    return res;
  }

  /**
   * Recalcula y actualiza la nota final de una materia para un usuario.
   * Este método es el corazón de la consolidación de notas y debe ser
   * llamado cada vez que un 'Attempt' (bloque) es finalizado.
   * @param userId - El ID del usuario.
   * @param subjectId - El ID de la materia.
   **/
  async updateSubjectResult(userId: number, subjectId: number): Promise<void> {
    // 1. Obtener todos los intentos finalizados para la materia/usuario.
    const finishedAttempts = await this.prisma.attempt.findMany({
      where: {
        userId,
        subjectId,
        status: 'FINISHED',
      },
      orderBy: { block: 'asc' },
    });

    if (finishedAttempts.length === 0) {
      // No hay nada que calcular si no hay intentos finalizados.
      return;
    }

    // 2. Obtener los créditos de la materia para guardarlos en el resultado.
    const subject = await this.prisma.subject.findUnique({
      where: { id: subjectId },
      select: { credits: true },
    });
    const credits = subject?.credits ?? 2;

    // 3. Preparar los datos para actualizar la tabla 'Result'.
    const resultData: {
      totalScore: number;
      [key: string]: number | null;
    } = {
      totalScore: 0,
      totalScoreBlock1: null,
      totalScoreBlock2: null,
      totalScoreBlock3: null,
      totalScoreBlock4: null,
      totalScoreBlock5: null,
    };

    let totalScoreSum = 0;
    for (const attempt of finishedAttempts) {
      // Mapea la nota del bloque al campo correspondiente (e.g., block 1 -> totalScoreBlock1)
      const blockFieldName = `totalScoreBlock${attempt.block}`;
      if (resultData.hasOwnProperty(blockFieldName)) {
        // CAMBIO: Se limita el score de cada bloque a un máximo de 100.
        const blockScore = Math.min(100, attempt.score);
        resultData[blockFieldName] = blockScore;
        totalScoreSum += blockScore;
      }
    }

    // 4. Calcular el promedio final de la materia.
    // CAMBIO: Se elimina Math.round() y se asegura que el promedio no exceda 100.
    const averageScore = totalScoreSum / finishedAttempts.length;
    resultData.totalScore = Math.min(100, averageScore);

    // 5. Actualizar (o crear si no existe) el registro en la tabla 'Result'.
    await this.prisma.result.upsert({
      where: {
        userId_subjectId: { userId, subjectId },
      },
      create: {
        userId,
        subjectId,
        credits,
        ...resultData,
      },
      update: {
        ...resultData,
      },
    });
  }

  /**
   * Obtiene todos los resultados finales de un usuario.
   * @param userId - El ID del usuario.
   */
  async getResultsForUser(userId: number) {
    return this.prisma.result.findMany({
      where: { userId },
      include: {
        subject: {
          select: {
            name: true,
            code: true,
            semester: true,
          },
        },
      },
      orderBy: {
        subject: {
          semester: 'asc',
        },
      },
    });
  }
}