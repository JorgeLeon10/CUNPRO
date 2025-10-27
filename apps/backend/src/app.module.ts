import { ProgressModule } from './progress/progress.module';
// apps/backend/src/app.module.ts
import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { SchoolsModule } from './schools/schools.module';
import { ProgramsModule } from './programs/programs.module';
import { SubjectsModule } from './subjects/subjects.module';
import { ModulesModule } from './modules/modules.module';
import { QuestionsModule } from './questions/questions.module';
import { ResultsModule } from './results/results.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { PrismaModule} from './prisma/prisma.module';
import { AttemptsModule } from './attempts/attempts.module';
import { IntermissionsModule } from './intermissions/intermissions.module';
import { AdminModule } from './admin/admin.module';


@Module({
  imports: [
        ProgressModule, 
    PrismaModule,
    AuthModule,
    UsersModule,
    SchoolsModule,
    ProgramsModule,
    SubjectsModule,
    ModulesModule,
    QuestionsModule,
    ResultsModule,
    DashboardModule,
    AuthModule,
    AttemptsModule,
    IntermissionsModule,
    AdminModule
  ],
})
export class AppModule {}
