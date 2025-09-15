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

  // 👇 acepta programId opcional (si viene, se usa para filtrar)
  @Get('subjects-by-semester')
  subjectsBySemester(
    @Query('semester', ParseIntPipe) semester: number,
    @Query('programId') programId?: string,
  ) {
    const pid = programId ? Number(programId) : undefined;
    return this.service.getSubjectsBySemester(semester, pid);
  }

  @Get('semesters-summary')
  semestersSummary(@Query('programId', ParseIntPipe) programId: number) {
    return this.service.getSemestersSummary(programId);
  }
}
