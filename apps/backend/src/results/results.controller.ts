// apps/backend/src/results/results.controller.ts
import { BadRequestException, Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { ResultsService } from './results.service';
import { CreateResultDto } from './dto/create-result.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';


@Controller('results')
export class ResultsController {
  constructor(private readonly results: ResultsService) {}

  /**
   * Crea un intento/resultado (compat: si viene moduleId, lo mapeamos a subjectId)
   */
  @Post()
  async create(@Body() dto: CreateResultDto) {
    // Compatibilidad: algunos clientes te envían moduleId por herencia anterior.
    // Mapeamos a subjectId si viene así.
    const subjectIdFromLegacy = (dto as any).moduleId;
    const subjectId = (dto as any).subjectId ?? subjectIdFromLegacy;

    if (!subjectId) {
      throw new BadRequestException('subjectId es requerido (antes moduleId).');
    }

    // Normalizamos el DTO para el servicio
    const normalized: any = {
      ...dto,
      subjectId: Number(subjectId),
    };
    delete normalized.moduleId;

    return this.results.create(normalized);
  }

  /**
   * Progreso del usuario en una materia
   * /results/subject-progress?userId=XX&subjectId=YY
   */

  @UseGuards(JwtAuthGuard)
  @Get('my-results')
  async getMyResults(@Req() req) {
    const userId: number = req.user.sub;
    
    // Llama al método 'getResultsForUser' del servicio
    return this.results.getResultsForUser(userId);
  }
}
