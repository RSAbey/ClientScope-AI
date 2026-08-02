"use client";

import { useState, useTransition } from "react";
import Link from "next/link";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { signInWithGoogleAction, signUpAction } from "@/lib/auth/actions";
import { USER_ROLES, ROLE_LABELS } from "@/types/auth";

export function RegisterForm() {
  const [pending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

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
            const result = await signUpAction(formData);
            if (!result.success) {
              setFormError(result.message);
              return;
            }
            setInfo(result.message);
          });
        }}
      >
        <Input
          label="Full name"
          name="fullName"
          type="text"
          autoComplete="name"
          required
          placeholder="Rusiru Abeywickrama"
        />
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
          autoComplete="new-password"
          required
          minLength={8}
          placeholder="At least 8 characters"
        />

        <div className="space-y-1.5">
          <label htmlFor="role" className="block text-sm font-medium text-zinc-300">
            Role
          </label>
          <select
            id="role"
            name="role"
            defaultValue="intern"
            className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-white focus:border-violet-500/50 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
          >
            {USER_ROLES.map((role) => (
              <option key={role} value={role} className="bg-[#0a0a0f] text-white">
                {ROLE_LABELS[role]}
              </option>
            ))}
          </select>
          <p className="text-xs text-zinc-500">
            Admins can later adjust roles. Default for new hires is Intern.
          </p>
        </div>

        <Button type="submit" variant="primary" className="w-full" disabled={pending}>
          {pending ? "Creating account..." : "Create account"}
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
          Continue with Google
        </Button>
      </form>

      <p className="text-center text-sm text-zinc-400">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-violet-300 hover:text-violet-200">
          Sign in
        </Link>
      </p>
    </div>
  );
}
