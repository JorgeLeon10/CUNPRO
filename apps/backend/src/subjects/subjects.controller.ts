import { Controller, Get, Param, Inject, forwardRef } from '@nestjs/common';
import { SubjectsService } from './subjects.service';
import { ModulesService } from '../modules/modules.service';


@Controller('subjects')
export class SubjectsController {
  constructor(private readonly subjectsService: SubjectsService,@Inject(forwardRef(()=> ModulesService)) private readonly modulesService: ModulesService) {}

  @Get('program/:programId')
  findByProgram(@Param('programId') programId: string) {
    return this.subjectsService.findByProgram(+programId);
  }
   @Get(':id/modules')
  findModules(@Param('id') id: string) {
    return this.modulesService.findBySubject(+id);
  }
}
