import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';

export interface GuestJwtPayload {
  sub: string; // guestSessionId
  roomId: string;
  hotelId: string;
  type: 'guest';
}

export interface AuthenticatedGuest {
  guestSessionId: string;
  roomId: string;
  hotelId: string;
}

// Registered under the explicit name 'guest-jwt' — the staff JwtStrategy
// already occupies the default 'jwt' strategy name. Without this explicit
// name, Passport would silently collide the two strategies.
@Injectable()
export class GuestJwtStrategy extends PassportStrategy(Strategy, 'guest-jwt') {
  constructor(configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('GUEST_JWT_SECRET')!,
    });
  }

  // Stateless by design (see Sprint 4 architecture note): no DB lookup here.
  // Signature + expiry validation (done above by Passport) is sufficient
  // for a short-lived, room-scoped, low-privilege guest session. The
  // GuestSession row exists for audit purposes only, written at issuance.
  validate(payload: GuestJwtPayload): AuthenticatedGuest {
    return {
      guestSessionId: payload.sub,
      roomId: payload.roomId,
      hotelId: payload.hotelId,
    };
  }
}