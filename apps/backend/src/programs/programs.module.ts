import { Module } from '@nestjs/common';
import { ProgramsController } from './programs.controller';
import { ProgramsService } from './programs.service';
import { SubjectsModule } from'../subjects/subjects.module';
import { PrismaService } from '../prisma/prisma.service';
import { SubjectsService } from '../subjects/subjects.service';

@Module({
  imports : [SubjectsModule],
  controllers: [ProgramsController],
  providers: [ProgramsService, SubjectsService, PrismaService],
  exports: [ProgramsService],
})
export class ProgramsModule {}
