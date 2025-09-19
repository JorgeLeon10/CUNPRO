// apps/backend/src/attempts/attempts.controller.ts
import { Body, Controller, Get, Param, ParseIntPipe, Post, Req, UseGuards } from '@nestjs/common';
import { AttemptsService } from './attempts.service';
import { StartAttemptDto } from './dto/start-attempt.dto';
import { SubmitAttemptDto } from './dto/submit-attempt.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('attempts')
export class AttemptsController {
  constructor(private readonly attempts: AttemptsService) {}

  @Post('start')
  start(@Req() req: any, @Body() dto: StartAttemptDto) {
    // 👇 toma id de múltiples alias por si la estrategia usa 'sub' o 'userId'
    const userId = Number(req.user?.id ?? req.user?.userId ?? req.user?.sub);
    if (!Number.isFinite(userId)) {
      // útil en desarrollo, te dirá exactamente qué llegó
      console.error('JWT payload inesperado:', req.user);
      throw new Error('No se pudo determinar userId desde el token');
    }
    return this.attempts.startAttempt(userId, {
      subjectId: Number(dto.subjectId),
      block: Number(dto.block),
    });
  }

  @Post(':id/submit')
  submit(@Req() req: any, @Param('id', ParseIntPipe) attemptId: number, @Body() body: SubmitAttemptDto) {
    const userId = Number(req.user?.id ?? req.user?.userId ?? req.user?.sub);
    return this.attempts.submitAttempt(userId, attemptId, body);
  }

  @Get('progress/subject/:subjectId')
  getProgress(@Req() req: any, @Param('subjectId', ParseIntPipe) subjectId: number) {
    const userId = Number(req.user?.id ?? req.user?.userId ?? req.user?.sub);
    return this.attempts.getSubjectProgress(userId, subjectId);
  }
}
