//apps\backend\src\auth\auth.service.ts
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
  //lista de usuarios "baneados"
  private blacklistedTokens = new Set<string>();

  constructor(private prisma: PrismaService, private jwt: JwtService) {}

  async login(email: string, password: string) {
    const norm = (email ?? '').trim().toLowerCase();

    // 1) Intentar con PreRegistered
    const pre = await this.prisma.preRegistered.findUnique({ where: { email: norm } });
    if (pre) {
      const ok = await compareMaybeHashed(password, pre.password);
      if (!ok) throw new UnauthorizedException('Credenciales inválidas');

      // Asegurar que exista User (buscando por email o cédula)
      let user = await this.prisma.user.findFirst({
        where: { OR: [{ email: norm }, { cedula: pre.cedula ?? '0000' }] },
      });

      if (!user) {
        // Hash si viene en claro
        const hashed =
          pre.password?.startsWith('$2') ? pre.password : await bcrypt.hash(pre.password ?? '', 10);

        user = await this.prisma.user.create({
          data: {
            email: pre.email,
            password: hashed,
            cedula: pre.cedula ?? '0000',
            name: pre.name ?? 'Estu',
            lastName: pre.lastName ?? 'Demo',
            role: pre.role ?? Role.STUDENT,
            schoolId: pre.schoolId ?? null,
            programId: pre.programId ?? null, // opcional: ya tienes esta FK en User
          },
        });
      }

      const payload = { sub: user.id, role: user.role, email: user.email };
      const accessToken = await this.jwt.signAsync(payload);

      return {
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          name: user.name,
          lastName: user.lastName,
          fullName: `${user.name ?? ''} ${user.lastName ?? ''}`.trim(),
          schoolId: user.schoolId ?? pre.schoolId ?? null,
          programId: user.programId ?? pre.programId ?? null,
        },
        accessToken,
        // compat temporal mientras actualizas el front:
      };
    }

    // 2) Fallback: tabla User (aquí NO sabemos programId si no está en User)
    const u = await this.prisma.user.findUnique({ where: { email: norm } });
    if (!u) throw new UnauthorizedException('Credenciales inválidas');

    const ok = await compareMaybeHashed(password, (u as any).password);
    if (!ok) throw new UnauthorizedException('Credenciales inválidas');

    const payload = { sub: u.id, role: u.role, email: u.email };
    const accessToken = await this.jwt.signAsync(payload);

    return {
      user: {
        id: u.id,
        email: u.email,
        role: u.role,
        name: u.name,
        lastName: u.lastName,
        fullName: `${u.name ?? ''} ${u.lastName ?? ''}`.trim(),
        schoolId: (u as any).schoolId ?? null,
        programId: (u as any).programId ?? null,
      },
      accessToken,
    };
  }

  // Cerrar sesión (invalidar token)
  async logout(token: string) {
    this.blacklistedTokens.add(token);
    return { message: 'Token invalidated' };
  }

  isBlacklisted(token: string): boolean {
    return this.blacklistedTokens.has(token);
  }
}
