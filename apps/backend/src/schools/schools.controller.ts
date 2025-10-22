import { Controller, Get, Param } from '@nestjs/common';
import { SchoolsService } from './schools.service';

@Controller('schools') // ✅ solo 'schools' (SIN 'api/')
export class SchoolsController {
  constructor(private readonly schools: SchoolsService) {}

  @Get()
  findAll() {
    return this.schools.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.schools.findOne(+id);
  }

  @Get('available/me')
  findMine() {
    // TODO: usa el userId real desde el request si ya tienes auth guard
    return this.schools.findAvailableForUser(1);
  }
}
