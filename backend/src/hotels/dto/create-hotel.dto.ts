import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsObject,
  IsArray,
  MaxLength,
} from 'class-validator';
import type { Prisma } from '@prisma/client';

export class CreateHotelDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  name!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  address!: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  timezone?: string;

  @IsOptional()
  @IsObject()
  settings?: Prisma.InputJsonValue;

  @IsOptional()
  @IsArray()
  images?: Prisma.InputJsonValue;
}