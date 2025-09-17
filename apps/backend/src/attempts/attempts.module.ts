// apps/backend/src/attempts/attempts.module.ts
import { Module } from '@nestjs/common';
import { AttemptsService } from './attempts.service';
import { AttemptsController } from './attempts.controller';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Module({
  controllers: [AttemptsController],
  providers: [AttemptsService, PrismaService, JwtAuthGuard],
})
export class AttemptsModule {}
