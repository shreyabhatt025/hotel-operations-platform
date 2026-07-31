import { IsString, IsNotEmpty, IsUUID, IsOptional, IsArray } from 'class-validator';
import type { Prisma } from '@prisma/client';

export class CreateRoomDto {
  @IsUUID()
  hotelId!: string;

  @IsString()
  @IsNotEmpty()
  roomNumber!: string;

  @IsOptional()
  @IsArray()
  images?: Prisma.InputJsonValue;
}