import { Controller, Get, Param } from '@nestjs/common';
import { ProgramsService } from './programs.service';
import { SubjectsService } from '../subjects/subjects.service';

@Controller('programs')
export class ProgramsController {
  constructor(
    private readonly programsService: ProgramsService,
    private readonly subjectsService: SubjectsService,
  ) {}

  @Get()
  findAll() {
    return this.programsService.findAll();
  }

  @Get('school/:schoolId')
  findBySchool(@Param('schoolId') schoolId: string) {
    return this.programsService.findBySchool(+schoolId);
  }

  @Get(':id/subjects')
  findSubjects(@Param('id') id: string) {
    return this.subjectsService.findByProgram(+id);
  }
  @Get('code/:code')
  findByCode(@Param('code') code: string) {
    return this.programsService.findByCode(code);
  }
}
