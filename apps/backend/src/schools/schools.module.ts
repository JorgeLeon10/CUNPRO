import { Module } from '@nestjs/common';
import { SchoolsController } from './schools.controller';
import { SchoolsService } from './schools.service';
import { ProgramsModule } from '../programs/programs.module';


@Module({
  imports: [ProgramsModule],   
  controllers: [SchoolsController],
  providers: [SchoolsService]
})
export class SchoolsModule {}
