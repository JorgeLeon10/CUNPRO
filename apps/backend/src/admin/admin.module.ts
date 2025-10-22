import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';   
import { AdminUsersController } from './users/admin-users.controller';
import { AdminUsersService } from './users/admin-users.service';
import { PreRegisteredModule } from '../pre-registered/pre-registered.module';

@Module({
  imports: [PrismaModule,PreRegisteredModule],
  controllers: [AdminUsersController],
  providers: [AdminUsersService],
})
export class AdminModule {}
