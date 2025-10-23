// src/pre-registered/pre-registered.module.ts
import { Module } from '@nestjs/common';
import { PreRegisteredController } from './pre-registered.controller';
import { PreRegisteredService } from './pre-registered.service';
import { PrismaModule } from '../prisma/prisma.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [PrismaModule,AuthModule],
  controllers: [PreRegisteredController],
  providers: [PreRegisteredService],
})
export class PreRegisteredModule {}
