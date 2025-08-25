import { forwardRef, Module } from '@nestjs/common';
import { SubjectsController } from './subjects.controller';
import { SubjectsService } from './subjects.service';
import { ModulesModule } from '../modules/modules.module';


@Module({
  imports : [
    forwardRef(() => ModulesModule),
  ],
  controllers: [SubjectsController],
  providers: [SubjectsService],
  exports: [SubjectsService],
  
})
export class SubjectsModule {}
