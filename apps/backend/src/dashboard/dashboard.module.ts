import { Module } from '@nestjs/common';
import { DashboardController } from './dashboard.controller';
import { UsersModule } from '../users/users.module';
import { SubjectsModule } from '../subjects/subjects.module';
import { ModulesModule } from '../modules/modules.module';
import { ResultsModule } from '../results/results.module';

@Module({
  imports: [UsersModule, SubjectsModule, ModulesModule, ResultsModule],
  controllers: [DashboardController],
})
export class DashboardModule {}
