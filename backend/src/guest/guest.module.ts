import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaModule } from '../prisma/prisma.module';
import { GuestController } from './guest.controller';
import { GuestService } from './guest.service';
import { GuestJwtStrategy } from './strategies/guest-jwt.strategy';

@Module({
  imports: [
    PassportModule,
    PrismaModule,
    // Separate JwtModule registration from AuthModule's — different secret,
    // different expiry, scoped only to this module's providers.
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>('GUEST_JWT_SECRET'),
        signOptions: {
          expiresIn: configService.get<number>('GUEST_JWT_EXPIRES_IN') as any,
        },
      }),
    }),
  ],
  controllers: [GuestController],
  providers: [GuestService, GuestJwtStrategy],
})
export class GuestModule {}