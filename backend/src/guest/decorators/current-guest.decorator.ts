import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { AuthenticatedGuest } from '../strategies/guest-jwt.strategy';

export const CurrentGuest = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthenticatedGuest => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);