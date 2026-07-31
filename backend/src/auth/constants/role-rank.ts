import { StaffRole } from '@prisma/client';

/**
 * Explicit rank map defining role hierarchy.
 * Higher number = more privilege. A user's rank must be >= the
 * minimum required rank to be authorized.
 *
 * This is defined explicitly rather than derived from enum declaration
 * order — see engineering notes below for why.
 */
export const ROLE_RANK: Record<StaffRole, number> = {
  [StaffRole.STAFF]: 1,
  [StaffRole.HOTEL_ADMIN]: 2,
  [StaffRole.SUPER_ADMIN]: 3,
};