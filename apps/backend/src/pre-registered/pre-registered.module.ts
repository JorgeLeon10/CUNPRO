import { Module } from '@nestjs/common';
import { PreRegisteredService } from './pre-registered.service';

@Module({
  providers: [PreRegisteredService],
  exports: [PreRegisteredService], // <- para que AuthModule pueda usarlo
})
export class PreRegisteredModule {}
