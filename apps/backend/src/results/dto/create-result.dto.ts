import {
  IsArray,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  Max,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

class AnswerDto {
  @IsString()
  questionId: string;

  // puede ser texto, índice, etc. Para mock lo dejamos flexible como string
  @IsString()
  answer: string;

  // opcional: si algún tipo de pregunta marca correct en el front
  @IsOptional()
  correct?: boolean;
}

export class CreateResultDto {
  // En mock, puedes usar el email como userId para simplificar
  @IsString()
  userId: string;

  @IsString()
  moduleId: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AnswerDto)
  answers: AnswerDto[];

  @IsNumber()
  @Min(0)
  @Max(100)
  score: number;

  @IsOptional()
  @IsNumber()
  timeSeconds?: number;
}
