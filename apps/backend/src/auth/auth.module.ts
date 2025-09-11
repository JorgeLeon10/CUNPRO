import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { UsersModule } from '../users/users.module';
import { PreRegisteredModule } from '../pre-registered/pre-registered.module';

@Module({
  imports: [UsersModule, PreRegisteredModule],  // 👈 importante
  controllers: [AuthController],
  providers: [AuthService],
  
})
export class AuthModule {}
