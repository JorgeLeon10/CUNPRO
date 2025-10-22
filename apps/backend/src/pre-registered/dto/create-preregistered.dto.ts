import {
  IsEmail, IsInt, IsOptional, IsString, MinLength, IsArray, ArrayUnique,
} from "class-validator";
import { Type } from "class-transformer";

export class CreatePreRegisteredDto {
  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(6)
  password!: string;

  @IsOptional() @IsString()
  cedula?: string;

  @IsOptional() @IsString()
  name?: string;

  @IsOptional() @IsString()
  lastName?: string;

  @IsOptional() @Type(() => Number) @IsInt()
  schoolId?: number;

  @IsOptional() @Type(() => Number) @IsInt()
  programId?: number;

  @IsOptional() @Type(() => Number) @IsInt()
  semester?: number;

  @IsOptional() @IsArray() @ArrayUnique() @Type(() => Number)
  subjects?: number[];
}