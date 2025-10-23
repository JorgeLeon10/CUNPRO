// src/admin/users/admin-users.service.ts
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { ListUsersDto } from './dto/list-users.dto';
import { Role } from '@prisma/client';

@Injectable()
export class AdminUsersService {
  constructor(private prisma: PrismaService) {}

  async list(dto: ListUsersDto) {
    const page = dto.page ?? 1;
    const pageSize = dto.pageSize ?? 10;
    const skip = (page - 1) * pageSize;

    const where: any = {};

    if (dto.search?.trim()) {
      const q = dto.search.trim();
      where.OR = [
        { name: { contains: q, mode: 'insensitive' } },
        { lastName: { contains: q, mode: 'insensitive' } },
        { email: { contains: q, mode: 'insensitive' } },
      ];
    }

    if (dto.role) where.role = dto.role;

    let orderBy: any = { createdAt: 'desc' };
    if (dto.sort) {
      const [field, dir] = dto.sort.split(':');
      if (field) {
        orderBy = { [field]: dir?.toLowerCase() === 'asc' ? 'asc' : 'desc' };
      }
    }

    const [total, data] = await Promise.all([
      this.prisma.user.count({ where }),
      this.prisma.user.findMany({
        where,
        orderBy,
        skip,
        take: pageSize,
        select: {
          id: true,
          email: true,
          name: true,
          lastName: true,
          role: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
    ]);

    return {
      data,
      meta: {
        page,
        pageSize,
        total,
        totalPages: Math.max(1, Math.ceil(total / pageSize)),
      },
    };
  }

  async getOne(id: number) {
    const u = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        lastName: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    if (!u) throw new NotFoundException('Usuario no encontrado');
    return u;
  }

  async updateRole(id: number, role: Role) {
    const exists = await this.prisma.user.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!exists) throw new NotFoundException('Usuario no encontrado');

    const updated = await this.prisma.user.update({
      where: { id },
      data: { role },
      select: {
        id: true,
        email: true,
        name: true,
        lastName: true,
        role: true,
        updatedAt: true,
      },
    });
    return updated;
  }

  /**
   * “Disable” seguro para tu schema actual (NO existe el campo `disabled`).
   * Opciones:
   *  A) Devolver 400 (lo que hacemos aquí).
   *  B) Hacer hard delete: await this.prisma.user.delete({ where: { id } })
   *  C) Agregar `disabled Boolean @default(false)` al schema y migrar.
   */
  async disable(id: number) {
    const exists = await this.prisma.user.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!exists) throw new NotFoundException('Usuario no encontrado');

    // Opción segura por ahora: explicamos que falta el campo en el schema.
    throw new BadRequestException(
      'No se puede desactivar: el modelo User no tiene el campo "disabled". ' +
        'Agrega `disabled Boolean @default(false)` al schema y migra, o cambia esta lógica a delete().',
    );

    // Si prefieres hard delete (con cascada definida en tu schema), descomenta:
    // return await this.prisma.user.delete({
    //   where: { id },
    //   select: { id: true, email: true, name: true, lastName: true, role: true },
    // });
  }
}
