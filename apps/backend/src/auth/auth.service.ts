// apps/backend/src/auth/auth.service.ts
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';
import { Role } from '@prisma/client';

const comparePassword = async (
  raw: string,
  stored?: string | null
): Promise<boolean> => {
  if (!stored) return false;
  // si parece hash bcrypt ($2a/$2b/$2y)
  if (stored.startsWith('$2')) {
    return (await import('bcryptjs')).compare(raw, stored);
  }
  // texto plano (solo dev)
  return raw === stored;
};

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService, private jwt: JwtService) {}

  async login(email: string, password: string) {
  // 👇 normaliza para evitar 401 por mayúsculas/espacios
  const norm = (email ?? '').trim().toLowerCase();

  // 1) Intentar con PreRegistered
  const pre = await this.prisma.preRegistered.findUnique({ where: { email: norm } });
  if (pre) {
    const ok = await bcrypt.compare(password, pre.password);
    if (!ok) throw new UnauthorizedException('Credenciales inválidas');

    const user = {
      id: pre.id,
      email: pre.email,
      role: pre.role as Role,
      programId: pre.programId,
      schoolId: pre.schoolId,
      name: pre.name,
      lastName: pre.lastName,
      fullName: `${pre.name ?? ''} ${pre.lastName ?? ''}`.trim(),
    };
    const access_token = this.jwt.sign({ sub: pre.id, role: pre.role });
    return { user, access_token };
  }

  // 2) Fallback: tabla User
  const u = await this.prisma.user.findUnique({ where: { email: norm } });
  if (!u) throw new UnauthorizedException('Credenciales inválidas');

  const ok = await bcrypt.compare(password, (u as any).password ?? '');
  if (!ok) throw new UnauthorizedException('Credenciales inválidas');

  const user = {
    id: u.id,
    email: u.email,
    role: u.role as Role,
    programId: (u as any).programId ?? null,
    schoolId: (u as any).schoolId ?? null,
    name: u.name,
    lastName: u.lastName,
    fullName: `${u.name ?? ''} ${u.lastName ?? ''}`.trim(),
  };
  const access_token = this.jwt.sign({ sub: u.id, role: u.role });
  return { user, access_token };
}
}
