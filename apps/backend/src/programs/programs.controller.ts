import { Controller, Get, Param } from '@nestjs/common';
import { ProgramsService } from './programs.service';
import { SubjectsService } from '../subjects/subjects.service';

@Controller('programs')
export class ProgramsController {
  constructor(
    private readonly programsService: ProgramsService,
    private readonly subjectsService: SubjectsService
  ) {}

  @Get()
  findAll() {
    return this.programsService.findAll();
  }

  @Get(':id/subjects')
  findSubjects(@Param('id') id: string) {
    return this.subjectsService.findByProgram(+id);
  }
}
