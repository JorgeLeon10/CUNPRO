// apps/backend/src/attempts/attempts.module.ts
import { Module } from '@nestjs/common';
import { AttemptsService } from './attempts.service';
import { AttemptsController } from './attempts.controller';
import { PrismaService } from '../prisma/prisma.service';
import { PrismaModule } from '../prisma/prisma.module';
import { ResultsModule } from '../results/results.module';

@Module({
  controllers: [AttemptsController],
  imports: [
    PrismaModule,
    ResultsModule,
  ],
  providers: [AttemptsService, PrismaService],
  exports: [AttemptsService],
})
export class AttemptsModule {}
