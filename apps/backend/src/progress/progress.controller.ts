import { Controller, Get, Param } from '@nestjs/common';
import { ProgressService } from './progress.service';

@Controller('progress')
export class ProgressController {
  constructor(private readonly progressService: ProgressService) {}

  @Get(':userId/:programId/:semester')
  async getSemesterProgress(
    @Param('userId') userId: string,
    @Param('programId') programId: string,
    @Param('semester') semester: string,
  ) {
    return this.progressService.getSemesterProgress(
      Number(userId),
      Number(programId),
      Number(semester),
    );
  }
}
