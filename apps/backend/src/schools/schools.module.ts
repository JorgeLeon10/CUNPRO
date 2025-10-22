// apps/backend/src/schools/schools.module.ts
import { Module } from '@nestjs/common';
import { SchoolsController } from './schools.controller';
import { SchoolsService } from './schools.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],     // ✅ en lugar de ProgramsModule
  controllers: [SchoolsController],
  providers: [SchoolsService], // ✅ PrismaService viene desde PrismaModule
})
export class SchoolsModule {}
