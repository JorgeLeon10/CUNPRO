import { Controller, Get, Param } from '@nestjs/common';
import { SubjectsService } from './subjects.service';
import { ModulesService } from '../modules/modules.service';

@Controller('subjects')
export class SubjectsController {
  constructor(
    private readonly subjectsService: SubjectsService,
    private readonly modulesService: ModulesService,
  ) {}

  @Get('program/:programId')
  findByProgram(@Param('programId') programId: string) {
    return this.subjectsService.findByProgram(+programId);
  }

  @Get(':id/modules')
  findModules(@Param('id') id: string) {
    return this.modulesService.findBySubject(+id);
  }

  @Get('program/:programId/semester/:semester')
  findByProgramAndSemester(
    @Param('programId') programId: string,
    @Param('semester') semester: string,
  ) {
    return this.subjectsService.findByProgramAndSemester(+programId, +semester);
  }

  // 👇 endpoint por code
  @Get('code/:code')
  findByCode(@Param('code') code: string) {
    return this.subjectsService.findByCode(code);
  }
}
