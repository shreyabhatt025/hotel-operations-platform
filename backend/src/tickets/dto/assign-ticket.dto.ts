import { IsOptional, IsUUID } from 'class-validator';

export class AssignTicketDto {
  // Explicit null unassigns; omitting the field entirely is rejected by
  // forbidNonWhitelisted anyway. @IsOptional() in class-validator treats
  // both null and undefined as "skip further validation," so null passes
  // through cleanly without triggering @IsUUID().
  @IsOptional()
  @IsUUID()
  assignedToId?: string | null;
}