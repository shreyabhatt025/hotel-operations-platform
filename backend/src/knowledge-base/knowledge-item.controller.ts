import {
  Controller,
  Post,
  Get,
  Patch,
  Delete,
  Body,
  Param,
  ParseUUIDPipe,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { StaffRole } from '@prisma/client';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { AuthenticatedUser } from '../auth/strategies/jwt.strategy';
import { KnowledgeItemService } from './knowledge-item.service';
import { CreateKnowledgeItemDto } from './dto/create-knowledge-item.dto';
import { UpdateKnowledgeItemDto } from './dto/update-knowledge-item.dto';

@Controller('knowledge-base')
@UseGuards(JwtAuthGuard, RolesGuard)
export class KnowledgeItemController {
  constructor(private readonly knowledgeItemService: KnowledgeItemService) {}

  @Post()
  @Roles(StaffRole.HOTEL_ADMIN)
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreateKnowledgeItemDto, @CurrentUser() user: AuthenticatedUser) {
    return this.knowledgeItemService.create(dto, user);
  }

  // No @Roles here — any authenticated staff member can browse, same as
  // RoomController's findAll/findOne.
  @Get()
  findAll(@CurrentUser() user: AuthenticatedUser) {
    return this.knowledgeItemService.findAllForStaff(user);
  }

  @Get(':id')
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.knowledgeItemService.findOneForStaff(id, user);
  }

  @Patch(':id')
  @Roles(StaffRole.HOTEL_ADMIN)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateKnowledgeItemDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.knowledgeItemService.update(id, dto, user);
  }

  @Delete(':id')
  @Roles(StaffRole.HOTEL_ADMIN)
  remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.knowledgeItemService.remove(id, user);
  }
}