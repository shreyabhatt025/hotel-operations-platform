import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { Prisma, StaffRole } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import type { AuthenticatedUser } from '../auth/strategies/jwt.strategy';
import { CreateKnowledgeItemDto } from './dto/create-knowledge-item.dto';
import type { UpdateKnowledgeItemDto } from './dto/update-knowledge-item.dto';

// deletedAt is intentionally absent — soft-delete state is enforced in
// WHERE clauses, never exposed in a response or checked after the fact.
const KNOWLEDGE_ITEM_SELECT = {
  id: true,
  hotelId: true,
  category: true,
  title: true,
  content: true,
  imageUrl: true,
  createdById: true,
  createdAt: true,
  updatedAt: true,
} as const;

const GUEST_KNOWLEDGE_ITEM_SELECT = {
  id: true,
  hotelId: true,
  category: true,
  title: true,
  content: true,
  imageUrl: true,
  createdAt: true,
  updatedAt: true,
} as const;

@Injectable()
export class KnowledgeItemService {
  constructor(private readonly prisma: PrismaService) {}

  // Returns {} for SUPER_ADMIN (unrestricted) or { hotelId } for everyone
  // else. Spread directly into a Prisma `where` so scope is enforced by
  // the query itself rather than by an app-code check after loading.
  private hotelScope(user: AuthenticatedUser): Prisma.KnowledgeItemWhereInput {
    return user.role === StaffRole.SUPER_ADMIN ? {} : { hotelId: user.hotelId! };
  }

  // ---------- Staff-facing ----------

  async create(dto: CreateKnowledgeItemDto, user: AuthenticatedUser) {
    // No existing row to scope a query against here — this check has to
    // happen in application code, comparing the DTO against the JWT's own
    // claims. SUPER_ADMIN may create for any hotel; everyone else only
    // for their own.
    if (user.role !== StaffRole.SUPER_ADMIN && dto.hotelId !== user.hotelId) {
      throw new ForbiddenException(
        'Cannot create knowledge items for another hotel',
      );
    }

    try {
      return await this.prisma.knowledgeItem.create({
        data: {
          ...dto,
          createdById: user.id,
        },
        select: KNOWLEDGE_ITEM_SELECT,
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2003'
      ) {
        throw new NotFoundException(`Hotel with id ${dto.hotelId} not found`);
      }
      throw error;
    }
  }

  findAllForStaff(user: AuthenticatedUser) {
    return this.prisma.knowledgeItem.findMany({
      where: { deletedAt: null, ...this.hotelScope(user) },
      select: KNOWLEDGE_ITEM_SELECT,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOneForStaff(id: string, user: AuthenticatedUser) {
    const item = await this.prisma.knowledgeItem.findFirst({
      where: { id, deletedAt: null, ...this.hotelScope(user) },
      select: KNOWLEDGE_ITEM_SELECT,
    });

    if (!item) {
      throw new NotFoundException(`Knowledge item with id ${id} not found`);
    }

    return item;
  }

  async update(id: string, dto: UpdateKnowledgeItemDto, user: AuthenticatedUser) {
    const { count } = await this.prisma.knowledgeItem.updateMany({
      where: { id, deletedAt: null, ...this.hotelScope(user) },
      data: dto,
    });

    if (count === 0) {
      throw new NotFoundException(`Knowledge item with id ${id} not found`);
    }

    return this.fetchAfterMutation(id);
  }

async remove(id: string, user: AuthenticatedUser) {
    const { count } = await this.prisma.knowledgeItem.updateMany({
      where: { id, deletedAt: null, ...this.hotelScope(user) },
      data: { deletedAt: new Date() },
    });

    if (count === 0) {
      throw new NotFoundException(`Knowledge item with id ${id} not found`);
    }

    // Deliberately not fetching/returning the row here — a soft-deleted
    // item is treated as nonexistent everywhere else in this service, so
    // handing it back in the response would contradict that.
    return { message: 'Knowledge item deleted successfully' };
  }

  // Used by update() only. remove() does not call this — see remove()'s
  // own comment for why returning a soft-deleted row would be wrong.
  // Used by update() only — see remove()'s own comment for why a
  // soft-deleted row is never fetched/returned there.
  private async fetchAfterMutation(id: string) {
    const item = await this.prisma.knowledgeItem.findFirst({
      where: { id, deletedAt: null },
      select: KNOWLEDGE_ITEM_SELECT,
    });

    if (!item) {
      throw new NotFoundException(`Knowledge item with id ${id} not found`);
    }

    return item;
  }
  // ---------- Guest-facing ----------

  findAllForGuest(hotelId: string) {
    return this.prisma.knowledgeItem.findMany({
      where: { hotelId, deletedAt: null },
      select: GUEST_KNOWLEDGE_ITEM_SELECT,
      orderBy: { category: 'asc' },
    });
  }

  async findOneForGuest(id: string, hotelId: string) {
    const item = await this.prisma.knowledgeItem.findFirst({
      where: { id, hotelId, deletedAt: null },
      select: GUEST_KNOWLEDGE_ITEM_SELECT,
    });

    if (!item) {
      throw new NotFoundException(`Knowledge item with id ${id} not found`);
    }

    return item;
  }
}