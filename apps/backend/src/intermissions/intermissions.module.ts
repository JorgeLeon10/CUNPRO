import { Module } from '@nestjs/common';
import { IntermissionsController } from './intermissions.controller';
import { IntermissionsService } from './intermissions.service';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  controllers: [IntermissionsController],
  providers: [IntermissionsService, PrismaService],
  exports: [IntermissionsService],
})
export class IntermissionsModule {}
