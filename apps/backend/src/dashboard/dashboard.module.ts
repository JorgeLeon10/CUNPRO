import { Module } from '@nestjs/common';
import { DashboardController } from './dashboard.controller';
import { UsersModule } from '../users/users.module';
import { SubjectsModule } from '../subjects/subjects.module';
import { ModulesModule } from '../modules/modules.module';
import { ResultsModule } from '../results/results.module';
import { AttemptsModule } from '../attempts/attempts.module';

@Module({
  imports: [UsersModule, SubjectsModule, ModulesModule, ResultsModule, AttemptsModule],
  controllers: [DashboardController],
})
export class DashboardModule {}
