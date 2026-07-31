import { IsNotEmpty, IsString } from 'class-validator';

export class GuestAccessDto {
  @IsString()
  @IsNotEmpty()
  qrToken: string;
}