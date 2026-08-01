import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { Prisma, StaffRole, TicketStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import type { AuthenticatedUser } from '../auth/strategies/jwt.strategy';
import type { AuthenticatedGuest } from '../guest/strategies/guest-jwt.strategy';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { UpdateTicketStatusDto } from './dto/update-ticket-status.dto';
import { AssignTicketDto } from './dto/assign-ticket.dto';

// Staff see the full record, including who it's assigned to.
const TICKET_SELECT = {
  id: true,
  hotelId: true,
  roomId: true,
  guestSessionId: true,
  title: true,
  description: true,
  status: true,
  assignedToId: true,
  createdAt: true,
  updatedAt: true,
  resolvedAt: true,
} as const;

// Guests get the same record minus assignedToId — internal staff
// assignment isn't guest-facing information.
const GUEST_TICKET_SELECT = {
  id: true,
  hotelId: true,
  roomId: true,
  guestSessionId: true,
  title: true,
  description: true,
  status: true,
  createdAt: true,
  updatedAt: true,
  resolvedAt: true,
} as const;

@Injectable()
export class TicketService {
  constructor(private readonly prisma: PrismaService) {}

  // ---------- Guest-facing ----------

  async createByGuest(guest: AuthenticatedGuest, dto: CreateTicketDto) {
    try {
      return await this.prisma.ticket.create({
        data: {
          hotelId: guest.hotelId,
          roomId: guest.roomId,
          guestSessionId: guest.guestSessionId,
          title: dto.title,
          description: dto.description,
        },
        select: GUEST_TICKET_SELECT,
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2003') {
          throw new NotFoundException('Room or guest session not found');
        }
      }
      throw error;
    }
  }

  findAllForGuest(guestSessionId: string) {
    return this.prisma.ticket.findMany({
      where: { guestSessionId },
      select: GUEST_TICKET_SELECT,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOneForGuest(id: string, guestSessionId: string) {
    const ticket = await this.prisma.ticket.findUnique({
      where: { id },
      select: GUEST_TICKET_SELECT,
    });

    // Same ticket ID, different guest session => treated identically to
    // "doesn't exist." Confirming existence to a guest who doesn't own it
    // would leak information for no reason.
    if (!ticket || ticket.guestSessionId !== guestSessionId) {
      throw new NotFoundException(`Ticket with id ${id} not found`);
    }

    return ticket;
  }

  // ---------- Staff-facing ----------

 findAllForStaff(user: AuthenticatedUser) {
    // Defensive check: a non-SUPER_ADMIN staff account without a hotelId
    // would be a data-integrity problem, not a valid request — this also
    // satisfies TypeScript that hotelId is a real string below.
    if (user.role !== StaffRole.SUPER_ADMIN && !user.hotelId) {
      throw new BadRequestException('Staff account is not associated with a hotel');
    }

    const where: Prisma.TicketWhereInput =
      user.role === StaffRole.SUPER_ADMIN
        ? {}
        : { hotelId: user.hotelId as string };

    return this.prisma.ticket.findMany({
      where,
      select: TICKET_SELECT,
      orderBy: { createdAt: 'desc' },
    });
  }
  async findOneForStaff(id: string, user: AuthenticatedUser) {
    const ticket = await this.prisma.ticket.findUnique({
      where: { id },
      select: TICKET_SELECT,
    });

    if (!ticket) {
      throw new NotFoundException(`Ticket with id ${id} not found`);
    }

    if (user.role !== StaffRole.SUPER_ADMIN && ticket.hotelId !== user.hotelId) {
      // Same reasoning as the guest-side check above: don't distinguish
      // "doesn't exist" from "exists but belongs to another hotel."
      throw new NotFoundException(`Ticket with id ${id} not found`);
    }

    return ticket;
  }

  async updateStatus(
    id: string,
    dto: UpdateTicketStatusDto,
    user: AuthenticatedUser,
  ) {
    // Reuses the hotel-scope + existence check rather than duplicating it.
    await this.findOneForStaff(id, user);

    try {
      return await this.prisma.ticket.update({
        where: { id },
        data: {
          status: dto.status,
          // Set on transition into RESOLVED, cleared on any transition
          // away from it — an unset resolvedAt on a reopened ticket would
          // be a real bug, not scope creep.
          resolvedAt: dto.status === TicketStatus.RESOLVED ? new Date() : null,
        },
        select: TICKET_SELECT,
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException(`Ticket with id ${id} not found`);
      }
      throw error;
    }
  }

  async assign(id: string, dto: AssignTicketDto, user: AuthenticatedUser) {
    const ticket = await this.findOneForStaff(id, user);

    if (dto.assignedToId) {
      const assignee = await this.prisma.user.findUnique({
        where: { id: dto.assignedToId },
        select: { id: true, hotelId: true, role: true, isActive: true, deletedAt: true },
      });

      if (!assignee || !assignee.isActive || assignee.deletedAt !== null) {
        throw new NotFoundException(
          `Staff user with id ${dto.assignedToId} not found`,
        );
      }

      // Confirmed requirement: assignee must belong to the ticket's hotel,
      // unless they're a SUPER_ADMIN (who isn't tied to any single hotel).
      if (
        assignee.role !== StaffRole.SUPER_ADMIN &&
        assignee.hotelId !== ticket.hotelId
      ) {
        throw new BadRequestException(
          'Assignee must belong to the same hotel as the ticket',
        );
      }
    }

    try {
      return await this.prisma.ticket.update({
        where: { id },
        data: { assignedToId: dto.assignedToId ?? null },
        select: TICKET_SELECT,
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2025') {
          throw new NotFoundException(`Ticket with id ${id} not found`);
        }
        if (error.code === 'P2003') {
          throw new NotFoundException(
            `Staff user with id ${dto.assignedToId} not found`,
          );
        }
      }
      throw error;
    }
  }
}