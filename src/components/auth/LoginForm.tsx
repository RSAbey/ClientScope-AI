"use client";

import { useState, useTransition } from "react";
import Link from "next/link";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { signInAction, signInWithGoogleAction } from "@/lib/auth/actions";

export function LoginForm({
  nextPath,
  message,
  error,
}: {
  nextPath?: string;
  message?: string;
  error?: string;
}) {
  const [pending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(error ?? null);
  const [info, setInfo] = useState<string | null>(message ?? null);

  return (
    <div className="space-y-6">
      {(formError || info) && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm ${
            formError
              ? "border-red-500/30 bg-red-500/10 text-red-200"
              : "border-emerald-500/30 bg-emerald-500/10 text-emerald-200"
          }`}
        >
          {formError ?? info}
        </div>
      )}

      <form
        className="space-y-4"
        action={(formData) => {
          startTransition(async () => {
            setFormError(null);
            setInfo(null);
            if (nextPath) formData.set("next", nextPath);
            const result = await signInAction(formData);
            if (!result.success) setFormError(result.message);
          });
        }}
      >
        <Input
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="you@company.com"
        />
        <Input
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          placeholder="••••••••"
        />
        <div className="flex justify-end">
          <Link
            href="/forgot-password"
            className="text-sm text-violet-300 hover:text-violet-200"
          >
            Forgot password?
          </Link>
        </div>
        <Button type="submit" variant="primary" className="w-full" disabled={pending}>
          {pending ? "Signing in..." : "Sign in"}
        </Button>
      </form>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-white/10" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-[#0a0a0f] px-3 text-zinc-500">Or continue with</span>
        </div>
      </div>

      <form
        action={() => {
          startTransition(async () => {
            setFormError(null);
            const result = await signInWithGoogleAction();
            if (!result.success) setFormError(result.message);
          });
        }}
      >
        <Button type="submit" variant="secondary" className="w-full" disabled={pending}>
          <GoogleIcon />
          Continue with Google
        </Button>
      </form>

      <p className="text-center text-sm text-zinc-400">
        Don&apos;t have an account?{" "}
        <Link href="/register" className="font-medium text-violet-300 hover:text-violet-200">
          Register
        </Link>
      </p>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden>
      <path
        fill="currentColor"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="currentColor"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="currentColor"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="currentColor"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}
