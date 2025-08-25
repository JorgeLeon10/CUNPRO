import { Controller, Get, Param } from '@nestjs/common';
import { SchoolsService } from './schools.service';

@Controller('schools')
export class SchoolsController {
  constructor(private readonly schoolsService: SchoolsService) {}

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
    // tu lógica actual
  }

  // 👇 NUEVA RUTA POR CÓDIGO
  @Get('code/:code')
  findByCode(@Param('code') code: string) {
    return this.schoolsService.findByCode(code);
  }
}
