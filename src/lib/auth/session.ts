import { createClient } from "@/lib/supabase/server";
import { isUserRole } from "@/lib/auth/roles";
import type { AuthUserSession, Profile, UserRole } from "@/types/auth";

export async function getSessionUser() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) return null;
  return user;
}

export async function getProfile(userId: string): Promise<Profile | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();

  if (error || !data) return null;

  const role: UserRole = isUserRole(data.role) ? data.role : "intern";

  return {
    id: data.id,
    email: data.email,
    full_name: data.full_name,
    role,
    avatar_url: data.avatar_url,
    created_at: data.created_at,
    updated_at: data.updated_at,
  };
}

export async function getAuthSession(): Promise<AuthUserSession | null> {
  const user = await getSessionUser();
  if (!user?.email) return null;

  const profile = await getProfile(user.id);

  return {
    id: user.id,
    email: user.email,
    profile,
  };
}

export async function requireAuthSession(): Promise<AuthUserSession> {
  const session = await getAuthSession();
  if (!session) {
    throw new Error("UNAUTHORIZED");
  }
  return session;
}
