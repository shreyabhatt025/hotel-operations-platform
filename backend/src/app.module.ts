import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { envValidationSchema } from './config/env.validation';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { HotelModule } from './hotels/hotel.module';
import { RoomModule } from './rooms/room.module';
import { GuestModule } from './guest/guest.module';
import { TicketModule } from './tickets/ticket.module';
import { KnowledgeItemModule } from './knowledge-base/knowledge-item.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: envValidationSchema,
    }),
    PrismaModule,
    AuthModule,
    HotelModule,
    RoomModule,
    GuestModule,
    TicketModule,
    KnowledgeItemModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}