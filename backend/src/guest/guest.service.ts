import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { GuestAccessDto } from './dto/guest-access.dto';

@Injectable()
export class GuestService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async access(dto: GuestAccessDto) {
    const room = await this.prisma.room.findUnique({
      where: { qrToken: dto.qrToken },
      select: {
        id: true,
        hotelId: true,
        roomNumber: true,
        deletedAt: true,
        hotel: { select: { name: true, deletedAt: true } },
      },
    });

    // Generic 401 for any invalid/soft-deleted room or hotel — this is a
    // public unauthenticated endpoint, so we deliberately don't distinguish
    // "token not found" from "room deleted" from "hotel deleted". Leaking
    // that distinction would let someone probe which qrTokens are real.
    if (!room || room.deletedAt !== null || room.hotel.deletedAt !== null) {
      throw new UnauthorizedException('Invalid access code');
    }

    const expiresInSeconds = this.configService.get<number>(
      'GUEST_JWT_EXPIRES_IN',
    )!;
    const expiresAt = new Date(Date.now() + expiresInSeconds * 1000);

    const session = await this.prisma.guestSession.create({
      data: {
        roomId: room.id,
        hotelId: room.hotelId,
        expiresAt,
      },
      select: { id: true },
    });

    const accessToken = this.jwtService.sign({
      sub: session.id,
      roomId: room.id,
      hotelId: room.hotelId,
      type: 'guest',
    });

    return {
      accessToken,
      expiresIn: expiresInSeconds,
      room: {
        id: room.id,
        roomNumber: room.roomNumber,
        hotelName: room.hotel.name,
      },
    };
  }
}