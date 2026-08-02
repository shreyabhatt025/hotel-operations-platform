import { Controller, Get, Param, ParseUUIDPipe, UseGuards } from '@nestjs/common';
import { GuestJwtGuard } from '../guest/guards/guest-jwt.guard';
import { CurrentGuest } from '../guest/decorators/current-guest.decorator';
import type { AuthenticatedGuest } from '../guest/strategies/guest-jwt.strategy';
import { KnowledgeItemService } from './knowledge-item.service';

@Controller('guest/knowledge-base')
@UseGuards(GuestJwtGuard)
export class GuestKnowledgeItemController {
  constructor(private readonly knowledgeItemService: KnowledgeItemService) {}

  @Get()
  findAll(@CurrentGuest() guest: AuthenticatedGuest) {
    return this.knowledgeItemService.findAllForGuest(guest.hotelId);
  }

  @Get(':id')
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentGuest() guest: AuthenticatedGuest,
  ) {
    return this.knowledgeItemService.findOneForGuest(id, guest.hotelId);
  }
}