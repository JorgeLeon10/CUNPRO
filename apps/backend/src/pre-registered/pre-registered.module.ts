import { Module } from '@nestjs/common';
import { PreRegisteredService } from './pre-registered.service';

@Module({
  providers: [PreRegisteredService],
  exports: [PreRegisteredService], // Necesario para usarlo en otros módulos
})
export class PreRegisteredModule {}
