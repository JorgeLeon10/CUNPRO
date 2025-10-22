import { Module } from '@nestjs/common';
import { SubjectsController } from './subjects.controller';
import { SubjectsService } from './subjects.service';
import { ModulesModule } from '../modules/modules.module';
import { PrismaService } from '../prisma/prisma.service';
<<<<<<< HEAD

=======
>>>>>>> 60db65acc497170ef2868191b21ac47a7fec8082

@Module({
  imports: [ModulesModule],
  controllers: [SubjectsController],
  providers: [SubjectsService,PrismaService],
  exports: [SubjectsService],
})
export class SubjectsModule {}
