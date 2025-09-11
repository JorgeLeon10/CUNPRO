// apps/backend/src/questions/questions.module.ts
import { Module } from '@nestjs/common';
import { QuestionsController } from './questions.controller';
import { QuestionsService } from './questions.service';
import { SubjectsModule } from '../subjects/subjects.module';
@Module({
  controllers: [QuestionsController],
  providers: [QuestionsService],
  exports: [QuestionsService],
   imports: [SubjectsModule]
})
export class QuestionsModule {}
