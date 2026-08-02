import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { KnowledgeItemController } from './knowledge-item.controller';
import { GuestKnowledgeItemController } from './guest-knowledge-item.controller';
import { KnowledgeItemService } from './knowledge-item.service';

@Module({
  imports: [PrismaModule],
  controllers: [KnowledgeItemController, GuestKnowledgeItemController],
  providers: [KnowledgeItemService],
})
export class KnowledgeItemModule {}