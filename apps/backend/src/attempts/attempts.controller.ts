// apps/backend/src/attempts/attempts.controller.ts
import { Body, Controller, Get, Param, ParseIntPipe, Post, Req, UseGuards } from '@nestjs/common';
import { AttemptsService } from './attempts.service';
import { StartAttemptDto, StartAttemptResDto } from './dto/start-attempt.dto';
import { SubmitAttemptDto } from './dto/submit-attempt.dto';
import { SubmitAttemptResDto } from './dto/submit-attempt.res';
import { SubjectProgressResDto } from './dto/progress.res';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

type AuthReq = Request & { user?: { id?: number; sub?: number } };

function getAuthUserId(req: AuthReq): number {
  const uid = req?.user?.id ?? req?.user?.sub;
  if (!uid) throw new Error('No authenticated user id in request.');
  return Number(uid);
}

@UseGuards(JwtAuthGuard)
@Controller('attempts')
export class AttemptsController {
  constructor(private readonly service: AttemptsService) {}

  @Post('start')
  async startAttempt(
    @Req() req: AuthReq,
    @Body() dto: StartAttemptDto
  ): Promise<StartAttemptResDto> {
    const userId = getAuthUserId(req);
    return this.service.startAttempt(userId, dto);
  }

  @Post(':attemptId/submit')
  async submitAttempt(
    @Req() req: AuthReq,
    @Param('attemptId', ParseIntPipe) attemptId: number,
    @Body() dto: SubmitAttemptDto
  ): Promise<SubmitAttemptResDto> {
    const userId = getAuthUserId(req);
    return this.service.submitAttempt(userId, attemptId, dto);
  }

  @Get('progress/subject/:subjectId')
  async getSubjectProgress(
    @Req() req: AuthReq,
    @Param('subjectId', ParseIntPipe) subjectId: number
  ): Promise<SubjectProgressResDto> {
    const userId = getAuthUserId(req);
    return this.service.getSubjectProgress(userId, subjectId);
  }
}
