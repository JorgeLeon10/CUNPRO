// apps/backend/src/questions/questions.controller.ts
import { Controller, Get, Query, ParseIntPipe } from '@nestjs/common';
import { QuestionsService } from './questions.service';

@Controller('questions')
export class QuestionsController {
  constructor(private readonly service: QuestionsService) {}
  @Get('blocks')
  blocks(@Query('subjectId', ParseIntPipe) subjectId: number) {
    return this.service.blocksForSubject(subjectId);
  }
  
  @Get()
  bySubjectAndBlock(
    @Query('subjectId', ParseIntPipe) subjectId: number,
    @Query('block', ParseIntPipe) block: number,
  ) {
    return this.service.bySubjectAndBlock(subjectId, block);
  }
}

