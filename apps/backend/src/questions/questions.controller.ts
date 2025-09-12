// apps/backend/src/questions/questions.controller.ts
import { Controller, Get, Query, ParseIntPipe } from '@nestjs/common';
import { QuestionsService } from './questions.service';

@Controller('questions')
export class QuestionsController {
  constructor(private readonly service: QuestionsService) {}

  // GET /questions?subjectId=1&block=2
  @Get()
  getBySubjectAndBlock(
    @Query('subjectId', ParseIntPipe) subjectId: number,
    @Query('block', ParseIntPipe) block: number,
  ) {
    return this.service.bySubjectAndBlock(subjectId, block);
  }
}
