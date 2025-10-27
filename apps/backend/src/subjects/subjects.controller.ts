import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { SubjectsService } from './subjects.service';
import { ModulesService } from '../modules/modules.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('subjects')
export class SubjectsController {
  constructor(
    private readonly subjectsService: SubjectsService,
    private readonly modulesService: ModulesService,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Get('program/:programId')
  findByProgram(@Param('programId') programId: string) {
    return this.subjectsService.findByProgram(+programId);
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id/modules')
  findModules(@Param('id') id: string) {
    return this.modulesService.findBySubject(+id);
  }

  @UseGuards(JwtAuthGuard)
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
