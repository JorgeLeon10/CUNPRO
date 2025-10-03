// apps/backend/src/auth/auth.service.ts
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';
import { Role } from '@prisma/client';

const compareMaybeHashed = async (raw: string, stored?: string | null) => {
  if (!stored) return false;
  if (stored.startsWith('$2')) return bcrypt.compare(raw, stored);
  return raw === stored;
};

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService, private jwt: JwtService) {}

  async login(email: string, password: string) {
    const norm = (email ?? '').trim().toLowerCase();

    // 1) Intentar con PreRegistered
    const pre = await this.prisma.preRegistered.findUnique({ where: { email: norm } });
    if (pre) {
      const ok = await compareMaybeHashed(password, pre.password);
      if (!ok) throw new UnauthorizedException('Credenciales inválidas');

      // Asegurar que exista User (buscando por email o cedula)
      let user = await this.prisma.user.findFirst({
        where: {
          OR: [
            { email: norm },
            { cedula: pre.cedula ?? '0000' }
          ]
        },
      });

      if (!user) {
        user = await this.prisma.user.create({
          data: {
            email: pre.email,
            password: pre.password,
            cedula: pre.cedula ?? '0000',
            name: pre.name ?? 'Estu',
            lastName: pre.lastName ?? 'Demo',
            role: pre.role ?? Role.STUDENT,
            schoolId: pre.schoolId ?? null,
          },
        });
      }

      const payload = { sub: user.id, role: user.role };
      const access_token = await this.jwt.signAsync(payload);

      return {
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          name: user.name,
          lastName: user.lastName,
          fullName: `${user.name ?? ''} ${user.lastName ?? ''}`.trim(),
          schoolId: user.schoolId ?? pre.schoolId ?? null,
          programId: pre.programId ?? null, // lo seguimos exponiendo desde PreRegistered
        },
        access_token,
      };
    }

    // 2) Fallback: tabla User (aquí NO sabemos programId)
    const u = await this.prisma.user.findUnique({ where: { email: norm } });
    if (!u) throw new UnauthorizedException('Credenciales inválidas');

    const ok = await compareMaybeHashed(password, (u as any).password);
    if (!ok) throw new UnauthorizedException('Credenciales inválidas');

    const payload = { sub: u.id, role: u.role };
    const access_token = await this.jwt.signAsync(payload);

    return {
      user: {
        id: u.id,
        email: u.email,
        role: u.role,
        name: u.name,
        lastName: u.lastName,
        fullName: `${u.name ?? ''} ${u.lastName ?? ''}`.trim(),
        schoolId: (u as any).schoolId ?? null,
        programId: null, // en este camino no lo tenemos
      },
      access_token,
    };
  }
}
