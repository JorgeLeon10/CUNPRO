import {
  BadRequestException,
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePreRegisteredDto } from './dto/create-preregistered.dto';
import * as bcrypt from 'bcryptjs';

type PreRegStatus = 'PENDING' | 'INVITED' | 'ACCEPTED' | 'EXPIRED' | 'REVOKED';

@Injectable()
export class PreRegisteredService {
  constructor(private prisma: PrismaService) {}

  async create(adminUserId: number, dto: CreatePreRegisteredDto) {
    const exists = await this.prisma.preRegistered.findUnique({
      where: { email: dto.email },
      select: { id: true },
    });
    if (exists)
      throw new BadRequestException('El correo ya está pre-registrado');

    const passwordHash = await bcrypt.hash(dto.password, 10);

    const inserted = await this.prisma.$queryRaw<Array<{ id: number }>>`
      INSERT INTO "PreRegistered"
        ("email","password","cedula","name","lastName","schoolId","programId","semester",
         "createdByUserId","status","createdAt","updatedAt")
      VALUES
        (${dto.email}, ${passwordHash}, ${dto.cedula ?? null}, ${dto.name ?? null}, ${dto.lastName ?? null},
         ${dto.schoolId ?? null}, ${dto.programId ?? null}, ${dto.semester ?? null},
         ${adminUserId}, 'PENDING', NOW(), NOW())
      RETURNING id
    `;
    const preRegisteredId = inserted?.[0]?.id;
    if (!preRegisteredId)
      throw new BadRequestException('No se pudo crear el pre-registro');

    if (dto.subjects?.length) {
      const values = dto.subjects
        .map((sid) => `(${preRegisteredId}, ${Number(sid)})`)
        .join(', ');
      await this.prisma.$executeRawUnsafe(
        `INSERT INTO "PreRegisteredSubject" ("preRegisteredId","subjectId") VALUES ${values}
         ON CONFLICT ("preRegisteredId","subjectId") DO NOTHING`,
      );
    }

    return this.prisma.preRegistered.findUnique({
      where: { id: preRegisteredId },
    });
  }

  async list() {
    const rows = await this.prisma.preRegistered.findMany({
      orderBy: { createdAt: 'desc' },
    });
    if (!rows.length) return [];

    const ids = rows.map((r) => r.id).join(',');
    const pivotes = ids
      ? await this.prisma.$queryRawUnsafe<
          Array<{ preRegisteredId: number; subjectId: number }>
        >(
          `SELECT "preRegisteredId","subjectId" FROM "PreRegisteredSubject" WHERE "preRegisteredId" IN (${ids})`,
        )
      : [];

    const map = new Map<number, number[]>();
    for (const p of pivotes) {
      (
        map.get(p.preRegisteredId) ??
        map.set(p.preRegisteredId, []).get(p.preRegisteredId)!
      ).push(p.subjectId);
    }
    return rows.map((r) => ({ ...r, subjects: map.get(r.id) ?? [] }));
  }

  async get(id: number) {
    const row = await this.prisma.preRegistered.findUnique({ where: { id } });
    if (!row) throw new NotFoundException('Pre-registro no encontrado');

    const subjects = await this.prisma.$queryRaw<Array<{ subjectId: number }>>`
      SELECT "subjectId" FROM "PreRegisteredSubject" WHERE "preRegisteredId" = ${id}
    `;
    return { ...row, subjects: subjects.map((s) => s.subjectId) };
  }

  async updateStatus(id: number, status: PreRegStatus, adminId: number | null) {
    const pre = await this.prisma.preRegistered.findUnique({
      where: { id },
      include: { preRegisteredSubjects: true },
    });
    if (!pre) throw new NotFoundException('Pre-registrado no encontrado');

    if (status === 'ACCEPTED') {
      if (pre.status !== 'PENDING') {
        await this.prisma.$executeRaw`
          UPDATE "PreRegistered"
          SET "status" = ${status}::"PreRegisteredStatus",
          "updatedAt" = NOW()
          WHERE "id" = ${id}
        `;
        return this.get(id);
      }
      if (!pre.cedula)
        throw new BadRequestException('No se puede promover: falta cédula');

      const exists = await this.prisma.user.findUnique({
        where: { email: pre.email },
        select: { id: true },
      });
      if (exists) throw new ConflictException('Email ya existe como usuario');

      try {
        await this.prisma.$transaction(async (tx) => {
          await tx.user.create({
            data: {
              email: pre.email,
              password: pre.password, // ya hash
              cedula: pre.cedula,
              name: pre.name ?? '',
              lastName: pre.lastName ?? '',
              role: 'STUDENT',
              schoolId: pre.schoolId ?? undefined,
              programId: pre.programId ?? undefined,
            },
          });

          await tx.$executeRaw`
          UPDATE "PreRegistered"
          SET "status" = ${status}::"PreRegisteredStatus",
          "updatedAt" = NOW()
          WHERE "id" = ${id}
          `;
        });
      } catch (e: any) {
        // Prisma unique violations / etc → 409/400, no 500
        const msg = e?.meta?.target?.join?.(',') || e?.message || 'Error de BD';
        throw new BadRequestException(`No se pudo promover: ${msg}`);
      }
      return this.get(id);
    }

    await this.prisma.$executeRaw`
        UPDATE "PreRegistered"
        SET "status" = ${status}::"PreRegisteredStatus",
       "updatedAt" = NOW()
        WHERE "id" = ${id}
        `;
    return this.get(id);
  }

  async delete(id: number) {
    await this.prisma.preRegisteredSubject.deleteMany({
      where: { preRegisteredId: id },
    });
    await this.prisma.preRegistered.delete({ where: { id } });
    return { ok: true };
  }
}
