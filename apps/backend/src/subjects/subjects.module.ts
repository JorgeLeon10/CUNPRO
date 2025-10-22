import { Module } from '@nestjs/common';
import { SubjectsController } from './subjects.controller';
import { SubjectsService } from './subjects.service';
import { ModulesModule } from '../modules/modules.module';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  imports: [ModulesModule],
  controllers: [SubjectsController],
  providers: [SubjectsService,PrismaService],
  exports: [SubjectsService],
})
export class SubjectsModule {}
