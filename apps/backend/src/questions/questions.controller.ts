// src/questions/questions.controller.ts

// 💡 PASO 1: Importa Query y ParseIntPipe para manejar parámetros de URL.
import { Controller, Get, Query, ParseIntPipe, NotFoundException } from '@nestjs/common';
import { QuestionsService } from './questions.service';

@Controller('questions') // La ruta base sigue siendo /questions
export class QuestionsController {
  constructor(private readonly questionsService: QuestionsService) {}

  // 💡 PASO 2: La ruta ahora es la raíz del controlador (/questions)
  // y espera un parámetro de consulta como "?subjectId=1".
  @Get()
  async findAllBySubject(@Query('subjectId', ParseIntPipe) subjectId: number) {
    const questions = await this.questionsService.findAllBySubject(subjectId);

    if (!questions || questions.length === 0) {
      // Es una buena práctica devolver un 404 si no se encuentran preguntas para esa materia.
      throw new NotFoundException(`No se encontraron preguntas para la materia con ID ${subjectId}`);
    }
    
    return questions;
  }
}