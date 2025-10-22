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
    // Este endpoint ya no expone 'answer' gracias al select en el service
    return this.service.bySubjectAndBlock(subjectId, block);
  }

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

//   @Get('subject-progress')
//   getSubjectProgress(
//     @Query('subjectId', ParseIntPipe) subjectId: number,
//     @Req() req: Request,
//   ) {
//     const userId = (req as any).user?.id;
//     return this.service.getSubjectProgress(subjectId, userId);
// }

}
