import { Module } from '@nestjs/common';
import { ResultsController } from './results.controller';
import { ResultsService } from './results.service';

@Module({
  controllers: [ResultsController],
  providers: [ResultsService], // 👈 registrar el servicio
  exports: [ResultsService],   // opcional: si lo usas en otros módulos
})
export class ResultsModule {}
