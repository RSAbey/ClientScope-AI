"use client";

import { useState, useTransition } from "react";
import Link from "next/link";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { forgotPasswordAction } from "@/lib/auth/actions";

export function ForgotPasswordForm() {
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
            const result = await forgotPasswordAction(formData);
            if (!result.success) {
              setFormError(result.message);
              return;
            }
            setInfo(result.message);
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
        <Button type="submit" variant="primary" className="w-full" disabled={pending}>
          {pending ? "Sending..." : "Send reset link"}
        </Button>
      </form>

      <p className="text-center text-sm text-zinc-400">
        Remembered your password?{" "}
        <Link href="/login" className="font-medium text-violet-300 hover:text-violet-200">
          Sign in
        </Link>
      </p>
    </div>
  );
}
