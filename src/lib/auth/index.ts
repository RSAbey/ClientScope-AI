export { requireRole } from "@/lib/auth/require-role";
export { isUserRole, hasRole, hasMinimumRole, canAccessCeoDashboard, canManageUsers, canAccessSalesTools } from "@/lib/auth/roles";
export { getAuthSession, getSessionUser, getProfile, requireAuthSession } from "@/lib/auth/session";
export {
  signUpAction,
  signInAction,
  signOutAction,
  forgotPasswordAction,
  resetPasswordAction,
  signInWithGoogleAction,
} from "@/lib/auth/actions";
export type { AuthActionResult } from "@/lib/auth/actions";
