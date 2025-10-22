// apps/backend/src/intermissions/intermissions.service.ts
import {
  BadRequestException, ForbiddenException, Injectable, NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { StartIntermissionDto } from './dto/start-intermission.dto';
import { InterStep } from './dto/advance-intermission.dto';

@Injectable()
export class IntermissionsService {
  constructor(private prisma: PrismaService) {}

  async start(userId: number, dto: StartIntermissionDto) {
    const minigameId = dto.minigameId?.toLowerCase() ?? null;
    const where = { user_subject_intermission_unique: { userId, subjectId: dto.subjectId } };
    const existing = await this.prisma.intermission.findUnique({ where });

    if (existing && existing.step !== 'FINISHED') return existing;

    return this.prisma.intermission.upsert({
      where,
      create: {
        userId,
        subjectId: dto.subjectId,
        blockFrom: dto.blockFrom,
        blockNext: dto.blockNext ?? null,
        minigameId,
        step: 'RESULTS',
      },
      update: {
        blockFrom: dto.blockFrom,
        blockNext: dto.blockNext ?? null,
        minigameId,
        step: 'RESULTS',
      },
    });
  }

  async getState(userId: number, subjectId: number) {
    const inter = await this.prisma.intermission.findUnique({
      where: { user_subject_intermission_unique: { userId, subjectId } },
    });
    if (!inter || inter.step === 'FINISHED') {
      throw new NotFoundException('No hay intermission activa.');
    }
    return inter;
  }

  async advance(userId: number, subjectId: number, step: InterStep, minigameId?: string) {
    const inter = await this.prisma.intermission.findUnique({
      where: { user_subject_intermission_unique: { userId, subjectId } },
    });
    if (!inter) throw new NotFoundException('Intermission no encontrada.');
    if (inter.userId !== userId) throw new ForbiddenException();
    if (inter.step === 'FINISHED') throw new BadRequestException('Intermission ya finalizada.');

    return this.prisma.intermission.update({
      where: { id: inter.id },
      data: { step, ...(minigameId ? { minigameId: minigameId.toLowerCase() } : {}) },
    });
  }

  async finish(userId: number, subjectId: number) {
    const inter = await this.prisma.intermission.findUnique({
      where: { user_subject_intermission_unique: { userId, subjectId } },
    });
    if (!inter) return { ok: true };
    if (inter.userId !== userId) throw new ForbiddenException();
    await this.prisma.intermission.update({ where: { id: inter.id }, data: { step: 'FINISHED' } });
    return { ok: true };
  }

  async getActive(userId: number) {
    const inter = await this.prisma.intermission.findFirst({
      where: { userId, NOT: { step: 'FINISHED' } },
      orderBy: { updatedAt: 'desc' },
    });
    return inter ?? null;
  }
}
