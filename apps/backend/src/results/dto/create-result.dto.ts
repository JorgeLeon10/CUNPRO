// apps/backend/src/results/dto/create-result.dto.ts
import { IsArray, IsInt, IsNumber, IsOptional } from 'class-validator';

export class CreateResultDto {
  @IsInt()
  userId!: number;

  @IsInt()
  moduleId!: number;

  @IsNumber()
  totalScore!: number;

  @IsOptional()
  @IsInt()
  timeSeconds?: number;

  @IsOptional()
  @IsArray()
  answers?: any[];
}
