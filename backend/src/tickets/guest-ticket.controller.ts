import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  ParseUUIDPipe,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { GuestJwtGuard } from '../guest/guards/guest-jwt.guard';
import { CurrentGuest } from '../guest/decorators/current-guest.decorator';
import type { AuthenticatedGuest } from '../guest/strategies/guest-jwt.strategy';
import { TicketService } from './ticket.service';
import { CreateTicketDto } from './dto/create-ticket.dto';

@Controller('guest/tickets')
@UseGuards(GuestJwtGuard)
export class GuestTicketController {
  constructor(private readonly ticketService: TicketService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(
    @Body() dto: CreateTicketDto,
    @CurrentGuest() guest: AuthenticatedGuest,
  ) {
    return this.ticketService.createByGuest(guest, dto);
  }

  @Get()
  findAll(@CurrentGuest() guest: AuthenticatedGuest) {
    return this.ticketService.findAllForGuest(guest.guestSessionId);
  }

  @Get(':id')
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentGuest() guest: AuthenticatedGuest,
  ) {
    return this.ticketService.findOneForGuest(id, guest.guestSessionId);
  }
}