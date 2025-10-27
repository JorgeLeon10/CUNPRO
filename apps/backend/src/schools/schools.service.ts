import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class SchoolsService {
  constructor(private prisma: PrismaService) {}

  // todas las escuelas (para admin)
  async findAll() {
    return this.prisma.school.findMany({
      select: { id: true, name: true }, // añade code si lo agregas al schema
      orderBy: { id: "asc" },
    });
  }

  async findOne(id: number) {
    return this.prisma.school.findUnique({
      where: { id },
      select: { id: true, name: true },
    });
  }

  // opcional: escuelas disponibles para el usuario autenticado
  async findAvailableForUser(userId: number) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { role: true, schoolId: true },
    });
    if (!user) return [];

    if (user.role === "ADMIN") {
      // Admin ve todas
      return this.findAll();
    }
    // Estudiante: solo su escuela (si tiene)
    if (user.schoolId) {
      const s = await this.findOne(user.schoolId);
      return s ? [s] : [];
    }
    return [];
  }
}
