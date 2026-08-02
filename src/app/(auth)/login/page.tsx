import type { Metadata } from "next";

import { AuthCard } from "@/components/auth/AuthCard";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Sign in",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; message?: string; error?: string }>;
}) {
  const params = await searchParams;

  return (
    <AuthCard
      title="Welcome back"
      subtitle="Sign in to the ClientScope AI Sales Operating System."
    >
      <LoginForm
        nextPath={params.next}
        message={params.message}
        error={
          params.error === "auth_callback_failed"
            ? "Authentication failed. Please try again."
            : params.error
        }
      />
    </AuthCard>
  );
}
