import type { UserRole } from "@/types/auth";
import { ROLE_RANK, USER_ROLES } from "@/types/auth";

export function isUserRole(value: unknown): value is UserRole {
  return typeof value === "string" && USER_ROLES.includes(value as UserRole);
}

export function hasRole(
  userRole: UserRole | null | undefined,
  allowed: UserRole | UserRole[]
): boolean {
  if (!userRole) return false;
  const list = Array.isArray(allowed) ? allowed : [allowed];
  return list.includes(userRole);
}

/** True if userRole rank >= minimum role rank. */
export function hasMinimumRole(
  userRole: UserRole | null | undefined,
  minimum: UserRole
): boolean {
  if (!userRole) return false;
  return ROLE_RANK[userRole] >= ROLE_RANK[minimum];
}

export function canAccessCeoDashboard(role: UserRole | null | undefined): boolean {
  return hasRole(role, ["admin", "manager"]);
}

export function canManageUsers(role: UserRole | null | undefined): boolean {
  return hasRole(role, "admin");
}

export function canAccessSalesTools(role: UserRole | null | undefined): boolean {
  return hasRole(role, ["admin", "manager", "sales"]);
}
