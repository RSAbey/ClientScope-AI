"use client";

import { useCallback, useRef, useState } from "react";

import { ProposalResult } from "@/components/generator/ProposalResult";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import {
  fetchProposal,
  GenerateProposalError,
} from "@/lib/generate-proposal";
import type { GeminiProposal } from "@/types/proposal";

function LoadingSpinner() {
  return (
    <svg
      className="h-5 w-5 animate-spin"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
      />
    </svg>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-4 animate-pulse sm:space-y-6">
      <div className="h-6 w-48 rounded-lg bg-white/10" />
      <div className="grid gap-4 lg:grid-cols-2">
        {[1, 2, 3, 4].map((item) => (
          <GlassCard key={item} className="space-y-3 p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-white/10" />
              <div className="h-5 w-40 rounded-lg bg-white/10" />
            </div>
            <div className="space-y-2">
              <div className="h-3 w-full rounded bg-white/10" />
              <div className="h-3 w-5/6 rounded bg-white/10" />
              <div className="h-3 w-4/6 rounded bg-white/10" />
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}

function getErrorMessage(error: unknown): string {
  if (error instanceof GenerateProposalError) {
    return error.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Something went wrong. Please try again.";
}

export function ProposalGenerator() {
  const [requirements, setRequirements] = useState("");
  const [proposal, setProposal] = useState<GeminiProposal | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const handleGenerate = useCallback(async () => {
    const trimmed = requirements.trim();

    if (!trimmed) {
      setError("Please enter your client requirements before generating.");
      setProposal(null);
      return;
    }

    setIsLoading(true);
    setError(null);
    setProposal(null);

    try {
      const result = await fetchProposal(trimmed);
      setProposal(result);

      requestAnimationFrame(() => {
        resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, [requirements]);

  return (
    <section id="generator" className="relative py-20 sm:py-28">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute top-0 left-1/2 h-[400px] w-[600px] -translate-x-1/2 rounded-full bg-violet-600/10 blur-[100px]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <Badge variant="accent" className="mb-4">
            AI Proposal Generator
          </Badge>
          <h2 className="text-[1.65rem] leading-tight font-bold tracking-tight text-white min-[375px]:text-3xl sm:text-4xl">
            Paste Requirements, Get a{" "}
            <span className="bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">
              Complete Proposal
            </span>
          </h2>
          <p className="mt-4 text-base text-zinc-400 sm:text-lg">
            Describe your client&apos;s project and generate a professional proposal
            with summary, features, timeline, LKR costs, and tech stack.
          </p>
        </div>

        <div className="mx-auto mt-10 max-w-4xl space-y-8">
          <GlassCard className="p-5 sm:p-8">
            <label htmlFor="requirements" className="block text-sm font-medium text-white">
              Client Requirements
            </label>
            <p className="mt-1 text-sm text-zinc-500">
              Include goals, features, platform, integrations, and any constraints.
            </p>
            <textarea
              id="requirements"
              rows={8}
              value={requirements}
              onChange={(event) => {
                setRequirements(event.target.value);
                if (error) setError(null);
              }}
              disabled={isLoading}
              placeholder="Example: Build an e-commerce website with product catalog, user accounts, cart, Stripe checkout, and an admin dashboard for order management..."
              className="mt-4 w-full resize-y rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-white placeholder:text-zinc-600 focus:border-violet-500/50 focus:outline-none focus:ring-2 focus:ring-violet-500/20 disabled:cursor-not-allowed disabled:opacity-60 sm:text-base"
            />

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-zinc-500 sm:text-sm">
                {requirements.trim().length.toLocaleString()} / 10,000 characters
              </p>
              <Button
                type="button"
                variant="primary"
                size="lg"
                onClick={handleGenerate}
                disabled={isLoading || !requirements.trim()}
                className="w-full sm:w-auto"
              >
                {isLoading ? (
                  <>
                    <LoadingSpinner />
                    Generating Proposal...
                  </>
                ) : (
                  "Generate Proposal"
                )}
              </Button>
            </div>
          </GlassCard>

          {error && (
            <GlassCard className="border-red-500/30 bg-red-500/5 p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <span className="text-xl" aria-hidden="true">
                  ⚠️
                </span>
                <div>
                  <h3 className="font-semibold text-red-300">Generation failed</h3>
                  <p className="mt-1 text-sm leading-relaxed text-red-200/80 sm:text-base">
                    {error}
                  </p>
                </div>
              </div>
            </GlassCard>
          )}

          {isLoading && <LoadingSkeleton />}

          {proposal && !isLoading && (
            <div ref={resultRef}>
              <ProposalResult
                proposal={proposal}
                requirements={requirements.trim()}
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
