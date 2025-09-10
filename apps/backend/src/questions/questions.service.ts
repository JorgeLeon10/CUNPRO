// src/questions/questions.service.ts

import { Injectable } from '@nestjs/common';
// 💡 PASO 1: Importa e inyecta el servicio de Prisma.
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class QuestionsService {
  // 💡 PASO 2: El constructor ahora solo necesita PrismaService.
  constructor(private prisma: PrismaService) {}

  // ⛔️ PASO 3: Toda la lógica de PATRONES y generación de texto se elimina.

  /**
   * Encuentra todas las preguntas para una materia específica directamente desde la base de datos.
   * Las devuelve ordenadas por racha (block) y su orden interno.
   * @param subjectId - El ID de la materia que queremos buscar.
   * @returns Una promesa con el arreglo de preguntas.
   */
  async findAllBySubject(subjectId: number) {
    console.log(`Buscando preguntas para la materia con ID: ${subjectId}`);
    
    const questions = await this.prisma.question.findMany({
      where: {
        subjectId: subjectId,
      },
      // 💡 PASO 4: La base de datos se encarga de ordenar los resultados.
      orderBy: [
        { block: 'asc' }, // Primero ordena por el número de racha
        { orderInBlock: 'asc' }, // Luego por el orden dentro de la racha
      ],
    });

    console.log(`Se encontraron ${questions.length} preguntas.`);
    return questions;
  }
}