export const USER_ROLES = ["admin", "sales", "manager", "intern"] as const;

export type UserRole = (typeof USER_ROLES)[number];

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  role: UserRole;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface AuthUserSession {
  id: string;
  email: string;
  profile: Profile | null;
}

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: "Admin",
  sales: "Sales",
  manager: "Manager",
  intern: "Intern",
};

/** Higher number = more privilege (for hierarchical checks). */
export const ROLE_RANK: Record<UserRole, number> = {
  intern: 1,
  sales: 2,
  manager: 3,
  admin: 4,
};
