import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { StaffRole } from '@prisma/client';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { ROLE_RANK } from '../constants/role-rank';
import type { AuthenticatedUser } from '../strategies/jwt.strategy';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // @Roles() specifies the MINIMUM required role. Any role ranked
    // at or above it in ROLE_RANK is authorized (e.g. @Roles(STAFF)
    // also allows HOTEL_ADMIN and SUPER_ADMIN).
    const requiredRoles = this.reflector.getAllAndOverride<StaffRole[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user: AuthenticatedUser = request.user;

    if (!user) {
      throw new ForbiddenException('Insufficient permissions');
    }

    const minimumRequiredRank = Math.min(
      ...requiredRoles.map((role) => ROLE_RANK[role]),
    );
    const userRank = ROLE_RANK[user.role];

    if (userRank < minimumRequiredRank) {
      throw new ForbiddenException('Insufficient permissions');
    }

    return true;
  }
}