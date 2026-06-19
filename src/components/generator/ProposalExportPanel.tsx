"use client";

import { useMemo, useState } from "react";

import { ProposalDocumentPreview } from "@/components/generator/ProposalDocumentPreview";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import { buildProposalDocument } from "@/lib/proposal-engine/build-proposal-document";
import { getProposalExportFilename } from "@/types/proposal-document";
import type { ExportFormat } from "@/types/proposal-document";
import type { GeminiProposal } from "@/types/proposal";
import { cn } from "@/lib/utils";

interface ProposalExportPanelProps {
  proposal: GeminiProposal;
  requirements: string;
}

export function ProposalExportPanel({
  proposal,
  requirements,
}: ProposalExportPanelProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [format, setFormat] = useState<ExportFormat>("pdf");
  const [isExporting, setIsExporting] = useState(false);

  const document = useMemo(
    () => buildProposalDocument({ proposal, requirements }),
    [proposal, requirements]
  );

  const handleExport = async () => {
    setIsExporting(true);
    const filename = getProposalExportFilename(format);

    try {
      if (format === "pdf") {
        const { downloadProposalPdfV2 } = await import(
          "@/lib/proposal-engine/export-pdf"
        );
        downloadProposalPdfV2(document, filename);
      } else {
        const { downloadProposalDocx } = await import(
          "@/lib/proposal-engine/export-docx"
        );
        await downloadProposalDocx(document, filename);
      }
      setIsOpen(false);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <>
      <Button
        type="button"
        variant="secondary"
        size="md"
        onClick={() => setIsOpen(true)}
        className="w-full sm:w-auto"
      >
        Export Proposal
      </Button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center p-3 sm:items-center sm:p-4">
          <button
            type="button"
            aria-label="Close export dialog"
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setIsOpen(false)}
          />
          <GlassCard className="relative z-10 flex max-h-[min(92dvh,900px)] w-full max-w-3xl flex-col overflow-hidden p-4 sm:p-6 lg:p-8">
            <div className="mb-4 flex shrink-0 items-start justify-between gap-3 sm:mb-5 sm:gap-4">
              <div className="min-w-0">
                <h3 className="text-lg font-semibold text-white sm:text-xl">
                  Export Proposal
                </h3>
                <p className="mt-1 text-sm text-zinc-500">
                  Preview your enterprise proposal, then choose a format.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close export dialog"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/5 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
              >
                ✕
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto">
              <p className="mb-3 text-xs font-medium uppercase tracking-wide text-zinc-500">
                Preview
              </p>
              <ProposalDocumentPreview
                document={document}
                className="max-h-[38vh] sm:max-h-[50vh]"
              />

              <p className="mb-3 mt-6 text-xs font-medium uppercase tracking-wide text-zinc-500">
                Export Format
              </p>
              <div className="grid grid-cols-1 gap-3 min-[425px]:grid-cols-2">
                {(
                  [
                    { id: "pdf" as const, label: "PDF", desc: "Corporate PDF document" },
                    {
                      id: "docx" as const,
                      label: "Word (.docx)",
                      desc: "Editable Word proposal",
                    },
                  ] as const
                ).map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setFormat(option.id)}
                    className={cn(
                      "min-h-[72px] rounded-xl border p-4 text-left transition-all",
                      format === option.id
                        ? "border-violet-500/50 bg-violet-500/10"
                        : "border-white/10 bg-white/[0.02] hover:border-white/20"
                    )}
                  >
                    <p className="font-semibold text-white">{option.label}</p>
                    <p className="mt-1 text-xs text-zinc-500">{option.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 flex shrink-0 flex-col-reverse gap-3 border-t border-white/10 pt-4 sm:mt-6 sm:flex-row sm:justify-end sm:border-t-0 sm:pt-0">
              <Button variant="ghost" size="md" onClick={() => setIsOpen(false)} className="w-full sm:w-auto">
                Cancel
              </Button>
              <Button
                variant="primary"
                size="md"
                onClick={handleExport}
                disabled={isExporting}
                className="w-full sm:w-auto"
              >
                {isExporting
                  ? "Generating..."
                  : `Download ${format === "pdf" ? "PDF" : "Word"}`}
              </Button>
            </div>
          </GlassCard>
        </div>
      )}
    </>
  );
}
