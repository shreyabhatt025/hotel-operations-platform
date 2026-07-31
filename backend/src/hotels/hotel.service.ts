import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateHotelDto } from './dto/create-hotel.dto';
import { UpdateHotelDto } from './dto/update-hotel.dto';

const HOTEL_SELECT = {
  id: true,
  name: true,
  address: true,
  timezone: true,
  settings: true,
  images: true,
  createdAt: true,
  updatedAt: true,
} as const;

@Injectable()
export class HotelService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateHotelDto) {
    return this.prisma.hotel.create({
      data: dto,
      select: HOTEL_SELECT,
    });
  }

  findAll() {
    return this.prisma.hotel.findMany({
      select: HOTEL_SELECT,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const hotel = await this.prisma.hotel.findUnique({
      where: { id },
      select: HOTEL_SELECT,
    });

    if (!hotel) {
      throw new NotFoundException(`Hotel with id ${id} not found`);
    }

    return hotel;
  }

 async update(id: string, dto: UpdateHotelDto) {
    try {
      return await this.prisma.hotel.update({
        where: { id },
        data: dto,
        select: HOTEL_SELECT,
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException(`Hotel with id ${id} not found`);
      }
      throw error;
    }
  }
}