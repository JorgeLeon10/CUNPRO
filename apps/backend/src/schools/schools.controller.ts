import { Controller, Get, Param } from '@nestjs/common';
import { SchoolsService } from './schools.service';
import { ProgramsService } from '../programs/programs.service';

@Controller('schools')
export class SchoolsController {
  constructor(
    private readonly schoolsService: SchoolsService,
    private readonly programsService: ProgramsService,
  ) {}

  @Get()
  findAll() {
    return this.schoolsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.schoolsService.findOne(+id);
  }

  @Get(':id/programs')
  findPrograms(@Param('id') id: string) {
    return this.programsService.findBySchool(+id);
  }
}
