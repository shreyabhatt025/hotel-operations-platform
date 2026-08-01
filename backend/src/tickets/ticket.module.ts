import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { TicketController } from './ticket.controller';
import { GuestTicketController } from './guest-ticket.controller';
import { TicketService } from './ticket.service';

@Module({
  imports: [PrismaModule],
  controllers: [TicketController, GuestTicketController],
  providers: [TicketService],
})
export class TicketModule {}