// src/programs/programs.controller.ts
import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { ProgramsService } from './programs.service';

@Controller('programs')
export class ProgramsController {
  constructor(private readonly programs: ProgramsService) {}

  @Get()
  findAll() {
    return this.programs.findAll();
  }

  @Get('school/:schoolId')
  findBySchool(@Param('schoolId', ParseIntPipe) schoolId: number) {
    return this.programs.findBySchool(schoolId);
  }
}
