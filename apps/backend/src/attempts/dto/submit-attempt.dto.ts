// apps/backend/src/attempts/dto/submit-attempt.dto.ts
import { IsArray, ArrayMinSize, IsInt, Min, IsNumber, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';

// El frontend puede enviar string | string[] (según plantilla)
export type AnswerGiven = string | string[];

class SubmitItemDto {
  @Type(() => Number) @IsInt() @Min(1)
  questionId!: number;

  // tiempo por pregunta en ms
  @Type(() => Number) @IsNumber({ maxDecimalPlaces: 2 }) @Min(0)
  timeMs!: number;

  // respuesta dada
  // (lo dejamos sin class-validator específico porque puede ser string o string[])
  answerGiven!: unknown;
}

export class SubmitAttemptDto {
  @IsArray() @ArrayMinSize(1)
  @Type(() => SubmitItemDto)
  items!: SubmitItemDto[];
}
