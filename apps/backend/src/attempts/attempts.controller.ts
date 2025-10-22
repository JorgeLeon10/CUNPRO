import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  Req,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { AttemptsService } from './attempts.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { StartAttemptDto } from './dto/start-attempt.dto';
import { AnswerOneDto } from './dto/answer-one.dto';

@UseGuards(JwtAuthGuard)
@Controller('attempts')
export class AttemptsController {
  constructor(private readonly attemptsService: AttemptsService) {}

  @Post('start')
  async startAttempt(@Req() req, @Body() startAttemptDto: StartAttemptDto) {
    const userId: number = req.user.sub;
    return this.attemptsService.startAttempt(userId, startAttemptDto);
  }

  @Get(':id/state')
  async getAttemptState(@Req() req, @Param('id', ParseIntPipe) id: number) {
    const userId: number = req.user.sub;
    return this.attemptsService.getState(userId, id);
  }

  @Post(':id/answer')
  async answerOne(
    @Req() req,
    @Param('id', ParseIntPipe) id: number,
    @Body() answerOneDto: AnswerOneDto,
  ) {
    const userId: number = req.user.sub;
    return this.attemptsService.answerOne(userId, id, answerOneDto);
  }

  @Get('progress/subject/:subjectId')
  async getSubjectProgress(
    @Req() req,
    @Param('subjectId', ParseIntPipe) subjectId: number,
  ) {
    const userId: number = req.user.sub;
    return this.attemptsService.getSubjectProgress(userId, subjectId);
  }
<<<<<<< HEAD
=======

  @Get('subject/:subjectId/last')
  async getLastAttempt(
    @Req() req,
    @Param('subjectId', ParseIntPipe) subjectId: number,
  ) {
    const userId: number = req.user.sub;
    // devuelve null si no hay intentos (200 OK) para no ver 404 en consola
    return this.attemptsService.getLastAttemptSummary(userId, subjectId);
  }

>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082
}