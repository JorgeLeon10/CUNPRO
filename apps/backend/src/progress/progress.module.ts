import { Module } from '@nestjs/common';
import { ProgressService } from './progress.service';
import { ProgressController } from './progress.controller';
import { SubjectsModule } from '../subjects/subjects.module';
import { AttemptsModule } from '../attempts/attempts.module';

@Module({
  imports: [
    SubjectsModule,
    AttemptsModule,
  ],
  controllers: [ProgressController],
  providers: [ProgressService],
  exports: [ProgressService],
})
export class ProgressModule {}
