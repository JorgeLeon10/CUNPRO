import { Module } from '@nestjs/common';
import { ProgramsController } from './programs.controller';
import { ProgramsService } from './programs.service';
import { SubjectsModule } from'../subjects/subjects.module';

@Module({
  imports : [SubjectsModule],
  controllers: [ProgramsController],
  providers: [ProgramsService]
})
export class ProgramsModule {}
