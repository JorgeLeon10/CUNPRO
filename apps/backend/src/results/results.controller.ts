import { Controller, Post, Body, Get, Param, Query } from '@nestjs/common';
import { CreateResultDto } from './dto/create-result.dto';
import { ResultsService } from './results.service';

@Controller('results')
export class ResultsController {
  constructor(private readonly resultsService: ResultsService) {}

  @Post()
  create(@Body() dto: CreateResultDto) {
    return this.resultsService.create(dto);
  }

  @Get('user/:userId')
  getHistory(@Param('userId') userId: string) {
    return this.resultsService.getUserHistory(userId);
  }
  @Get('progress')
  getProgress(
    @Query('userId') userId: string,
    @Query('subjectId') subjectId: string,
  ) {
    // TODO: reemplazar este mock por llamada real a ModulesService
    const subjectModules = [
      { id: `${subjectId}-r1`, name: 'Racha 1' },
      { id: `${subjectId}-r2`, name: 'Racha 2' },
      { id: `${subjectId}-r3`, name: 'Racha 3' },
    ];

    return this.resultsService.getSubjectProgress(userId, subjectModules);
  }
}
