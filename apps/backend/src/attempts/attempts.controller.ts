import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AttemptsService } from './attempts.service';
import { StartAttemptDto } from './dto/start-attempt.dto';
import { SubmitAttemptDto } from './dto/submit-attempt.dto';
import { AnswerOneDto } from './dto/answer-one.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('attempts')
export class AttemptsController {
  constructor(private readonly attempts: AttemptsService) {}

  private getUserId(req: any): number {
    const userId = Number(req.user?.id ?? req.user?.userId ?? req.user?.sub);
    if (!Number.isFinite(userId)) {
      console.error('JWT payload inesperado:', req.user);
      throw new Error('No se pudo determinar userId desde el token');
    }
    return userId;
  }

  @Post('start')
  start(@Req() req: any, @Body() dto: StartAttemptDto) {
    const userId = this.getUserId(req);
    return this.attempts.startAttempt(userId, {
      subjectId: Number(dto.subjectId),
      block: Number(dto.block),
    });
  }

  // Batch (legacy) para la racha completa
  @Post(':id/submit')
  submit(
    @Req() req: any,
    @Param('id', ParseIntPipe) attemptId: number,
    @Body() body: SubmitAttemptDto,
  ) {
    const userId = this.getUserId(req);
    return this.attempts.submitAttempt(userId, attemptId, body);
  }

  // Estado actual (reanudación)
  @Get(':id/state')
  getState(@Req() req: any, @Param('id', ParseIntPipe) attemptId: number) {
    const userId = this.getUserId(req);
    return this.attempts.getState(userId, attemptId);
  }

  // Responder una sola pregunta y avanzar
  @Post(':id/answer')
  answerOne(
    @Req() req: any,
    @Param('id', ParseIntPipe) attemptId: number,
    @Body() body: AnswerOneDto,
  ) {
    const userId = this.getUserId(req);
    return this.attempts.answerOne(userId, attemptId, body);
  }

  // ✅ Progreso por materia (tu ruta original con :subjectId)
  @Get('progress/subject/:subjectId')
  getProgressPathParam(
    @Req() req: any,
    @Param('subjectId', ParseIntPipe) subjectId: number,
  ) {
    const userId = this.getUserId(req);
    return this.attempts.getSubjectProgress(userId, subjectId);
  }

  // ✅ Alias opcional con query param (?subjectId=)
  @Get('subject-progress')
  getProgressQuery(@Req() req: any, @Query('subjectId') subjectId: string) {
    const userId = this.getUserId(req);
    return this.attempts.getSubjectProgress(userId, Number(subjectId));
  }

  // ⭐️ NUEVO: último resultado (última racha terminada) por materia
  @Get('subject/:subjectId/last')
  getLastAttemptForSubject(
    @Req() req: any,
    @Param('subjectId', ParseIntPipe) subjectId: number,
  ) {
    const userId = this.getUserId(req);
    return this.attempts.getLastAttemptSummary(userId, subjectId);
  }

  // ⭐️ NUEVO: resumen de un intento por id (útil para pantalla de resultados)
  @Get(':id/summary')
  getAttemptSummary(
    @Req() req: any,
    @Param('id', ParseIntPipe) attemptId: number,
  ) {
    const userId = this.getUserId(req);
    return this.attempts.getAttemptSummary(userId, attemptId);
  }
}
