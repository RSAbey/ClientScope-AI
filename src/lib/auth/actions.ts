"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";

import { createClient } from "@/lib/supabase/server";
import { isUserRole } from "@/lib/auth/roles";
import type { UserRole } from "@/types/auth";

function getSiteOrigin(headerList: Headers): string {
  const origin = headerList.get("origin");
  if (origin) return origin;

  const host = headerList.get("host");
  const protocol = host?.includes("localhost") ? "http" : "https";
  return host ? `${protocol}://${host}` : "http://localhost:3000";
}

export type AuthActionResult = {
  success: boolean;
  message: string;
};

export async function signUpAction(formData: FormData): Promise<AuthActionResult> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const fullName = String(formData.get("fullName") ?? "").trim();
  const roleValue = String(formData.get("role") ?? "intern");
  const role: UserRole = isUserRole(roleValue) ? roleValue : "intern";

  if (!email || !password) {
    return { success: false, message: "Email and password are required." };
  }

  if (password.length < 8) {
    return { success: false, message: "Password must be at least 8 characters." };
  }

  const supabase = await createClient();
  const headerList = await headers();
  const origin = getSiteOrigin(headerList);

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${origin}/auth/callback?next=/app/dashboard`,
      data: {
        full_name: fullName,
        role,
      },
    },
  });

  if (error) {
    return { success: false, message: error.message };
  }

  // If email confirmation is disabled, session exists immediately.
  if (data.session) {
    redirect("/app/dashboard");
  }

  return {
    success: true,
    message:
      "Account created. Check your email to confirm your address, then sign in.",
  };
}

export async function signInAction(formData: FormData): Promise<AuthActionResult> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { success: false, message: "Email and password are required." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return { success: false, message: error.message };
  }

  redirect("/app/dashboard");
}

export async function signOutAction(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export async function forgotPasswordAction(
  formData: FormData
): Promise<AuthActionResult> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();

  if (!email) {
    return { success: false, message: "Email is required." };
  }

  const supabase = await createClient();
  const headerList = await headers();
  const origin = getSiteOrigin(headerList);

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/callback?next=/reset-password`,
  });

  if (error) {
    return { success: false, message: error.message };
  }

  return {
    success: true,
    message: "If an account exists for that email, a reset link has been sent.",
  };
}

export async function resetPasswordAction(
  formData: FormData
): Promise<AuthActionResult> {
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirmPassword") ?? "");

  if (!password || password.length < 8) {
    return { success: false, message: "Password must be at least 8 characters." };
  }

  if (password !== confirm) {
    return { success: false, message: "Passwords do not match." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });

  if (error) {
    return { success: false, message: error.message };
  }

  redirect("/app/dashboard");
}

export async function signInWithGoogleAction(): Promise<AuthActionResult> {
  const supabase = await createClient();
  const headerList = await headers();
  const origin = getSiteOrigin(headerList);

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${origin}/auth/callback?next=/app/dashboard`,
      queryParams: {
        access_type: "offline",
        prompt: "consent",
      },
    },
  });

  if (error) {
    return { success: false, message: error.message };
  }

  if (data.url) {
    redirect(data.url);
  }

  return { success: false, message: "Unable to start Google sign-in." };
}
