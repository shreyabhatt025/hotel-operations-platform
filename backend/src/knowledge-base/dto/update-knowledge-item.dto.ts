import { OmitType, PartialType } from '@nestjs/mapped-types';
import { CreateKnowledgeItemDto } from './create-knowledge-item.dto';

// hotelId is immutable after creation — same reasoning as UpdateRoomDto
// omitting hotelId. Moving content between hotels isn't an "update," it's
// effectively a different record.
export class UpdateKnowledgeItemDto extends PartialType(
  OmitType(CreateKnowledgeItemDto, ['hotelId'] as const),
) {}