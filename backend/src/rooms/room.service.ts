import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { randomBytes } from 'crypto';
import { Prisma } from '@prisma/client';
import * as QRCode from 'qrcode';
import { PrismaService } from '../prisma/prisma.service';
import { CreateRoomDto } from './dto/create-room.dto';
import type { UpdateRoomDto } from './dto/update-room.dto';

const ROOM_SELECT = {
  id: true,
  hotelId: true,
  roomNumber: true,
  images: true,
  createdAt: true,
  updatedAt: true,
} as const;

@Injectable()
export class RoomService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateRoomDto) {
    try {
      return await this.prisma.room.create({
        data: {
          ...dto,
          qrToken: randomBytes(24).toString('hex'),
        },
        select: ROOM_SELECT,
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new ConflictException(
            `Room ${dto.roomNumber} already exists for this hotel`,
          );
        }
        if (error.code === 'P2003') {
          throw new NotFoundException(`Hotel with id ${dto.hotelId} not found`);
        }
      }
      throw error;
    }
  }

  findAll() {
    return this.prisma.room.findMany({
      select: ROOM_SELECT,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const room = await this.prisma.room.findUnique({
      where: { id },
      select: ROOM_SELECT,
    });

    if (!room) {
      throw new NotFoundException(`Room with id ${id} not found`);
    }

    return room;
  }

  async update(id: string, dto: UpdateRoomDto) {
    try {
      return await this.prisma.room.update({
        where: { id },
        data: dto,
        select: ROOM_SELECT,
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2025') {
          throw new NotFoundException(`Room with id ${id} not found`);
        }
        if (error.code === 'P2002') {
          throw new ConflictException(
            `Room number already in use for this hotel`,
          );
        }
      }
      throw error;
    }
  }

  // Encodes the room's permanent qrToken as a PNG. Nothing is stored —
  // regenerated on every request from the same source of truth (Room.qrToken),
  // so there's no cache invalidation problem and no risk of a stale QR image.
  async generateQrCode(id: string): Promise<Buffer> {
    const room = await this.prisma.room.findUnique({
      where: { id },
      select: { qrToken: true },
    });

    if (!room) {
      throw new NotFoundException(`Room with id ${id} not found`);
    }

    return QRCode.toBuffer(room.qrToken, { type: 'png', width: 300 });
  }
}