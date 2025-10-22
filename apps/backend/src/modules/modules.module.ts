import { forwardRef, Module } from '@nestjs/common';
import { ModulesController } from './modules.controller';
import { ModulesService } from './modules.service';
import { SubjectsModule } from '../subjects/subjects.module';

@Module({
  imports: [
    forwardRef(()=> SubjectsModule),
  ],
  controllers: [ModulesController],
  providers: [ModulesService],
  exports: [ModulesService],
})
export class ModulesModule {}
