"use client";

import type { ProposalDocument } from "@/types/proposal-document";
import { cn } from "@/lib/utils";

interface ProposalDocumentPreviewProps {
  document: ProposalDocument;
  className?: string;
}

function PreviewSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border-b border-white/10 pb-5 last:border-b-0">
      <h4 className="mb-2 text-sm font-semibold text-violet-300">{title}</h4>
      <div className="text-sm leading-relaxed text-zinc-300">{children}</div>
    </section>
  );
}

export function ProposalDocumentPreview({
  document,
  className,
}: ProposalDocumentPreviewProps) {
  return (
    <div
      className={cn(
        "max-h-[60vh] space-y-5 overflow-y-auto rounded-xl border border-white/10 bg-white/[0.02] p-5 sm:p-6",
        className
      )}
    >
      <PreviewSection title="Cover Page">
        <p>Proposal ID: {document.cover.proposalId}</p>
        <p>Client: {document.cover.clientName}</p>
        <p>Project: {document.cover.projectName}</p>
        <p>Date: {document.cover.date}</p>
      </PreviewSection>

      <PreviewSection title="Chairman's Message">
        <p className="whitespace-pre-line">{document.chairmansMessage}</p>
      </PreviewSection>

      <PreviewSection title="Executive Summary">
        <p>{document.executiveSummary}</p>
      </PreviewSection>

      <PreviewSection title="Project Background">
        <p className="whitespace-pre-line">{document.projectBackground}</p>
      </PreviewSection>

      <PreviewSection title="Business Objectives">
        <ul className="list-disc space-y-1 pl-5">
          {document.businessObjectives.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      </PreviewSection>

      <PreviewSection title="Proposed Solution">
        <p>{document.proposedSolution}</p>
      </PreviewSection>

      <PreviewSection title="Functional Requirements">
        <ul className="list-disc space-y-1 pl-5">
          {document.functionalRequirements.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      </PreviewSection>

      <PreviewSection title="Technical Architecture">
        <p>Frontend: {document.technicalArchitecture.frontend}</p>
        <p>Backend: {document.technicalArchitecture.backend}</p>
        <p>Database: {document.technicalArchitecture.database}</p>
        <p>Hosting: {document.technicalArchitecture.hosting}</p>
        <p>Security: {document.technicalArchitecture.security}</p>
      </PreviewSection>

      <PreviewSection title="Development Roadmap">
        <p>{document.developmentRoadmap.length} milestones defined</p>
      </PreviewSection>

      <PreviewSection title="Project Timeline">
        <p>{document.timeline.length} phases | Total: {document.totalDuration}</p>
      </PreviewSection>

      <PreviewSection title="Cost Breakdown">
        <p>{document.costBreakdown.length} line items | Total: {document.totalCost}</p>
      </PreviewSection>

      <PreviewSection title="Deliverables">
        <ul className="list-disc space-y-1 pl-5">
          {document.deliverables.slice(0, 5).map((item, i) => (
            <li key={i}>{item}</li>
          ))}
          {document.deliverables.length > 5 && (
            <li>+ {document.deliverables.length - 5} more items</li>
          )}
        </ul>
      </PreviewSection>

      <PreviewSection title="Developer Guidelines">
        <p>Folder structure, coding standards, database, security, deployment</p>
      </PreviewSection>

      <PreviewSection title="Risks and Assumptions">
        <p>{document.risksAndAssumptions.risks.length} risks, {document.risksAndAssumptions.assumptions.length} assumptions</p>
      </PreviewSection>

      <PreviewSection title="Maintenance and Support">
        <ul className="list-disc space-y-1 pl-5">
          {document.maintenanceAndSupport.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      </PreviewSection>

      <PreviewSection title="Terms and Conditions">
        <p>{document.termsAndConditions.length} clauses</p>
      </PreviewSection>

      <PreviewSection title="About the Consultant">
        <div className="rounded-lg border border-blue-500/30 bg-blue-500/5 p-4">
          <div className="mb-3 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-blue-600 text-xs font-bold text-white">
              360
            </div>
            <div>
              <p className="font-semibold text-white">{document.aboutConsultant.name}</p>
              <p className="text-xs text-zinc-400">{document.aboutConsultant.title}</p>
            </div>
          </div>
          <p>{document.aboutConsultant.introduction}</p>
          <p className="mt-2">{document.aboutConsultant.experience}</p>
          <p className="mt-2 text-violet-200">{document.aboutConsultant.projectEngagement}</p>
          <p className="mt-3 text-xs font-medium uppercase tracking-wide text-zinc-500">
            Professional Profiles
          </p>
          <ul className="mt-1 space-y-1 text-xs">
            <li>
              <a
                href={document.aboutConsultant.profiles.website}
                className="text-blue-400 hover:underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                {document.aboutConsultant.profiles.website}
              </a>
            </li>
            <li>
              <a
                href={document.aboutConsultant.profiles.linkedin}
                className="text-blue-400 hover:underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                LinkedIn
              </a>
            </li>
            <li>
              <a
                href={document.aboutConsultant.profiles.facebook}
                className="text-blue-400 hover:underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                Facebook
              </a>
            </li>
          </ul>
        </div>
      </PreviewSection>

      <PreviewSection title={`About ${document.aboutCompany.name}`}>
        <div className="rounded-lg border border-blue-500/30 bg-blue-500/5 p-4">
          <div className="mb-3 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-blue-600 text-xs font-bold text-white">
              360
            </div>
            <div>
              <p className="font-semibold text-white">{document.aboutCompany.name}</p>
              <p className="text-xs italic text-zinc-400">&ldquo;{document.aboutCompany.motto}&rdquo;</p>
            </div>
          </div>
          <p>{document.aboutCompany.description}</p>
          <p className="mt-3 text-xs font-medium uppercase tracking-wide text-zinc-500">
            Services ({document.aboutCompany.services.length})
          </p>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-xs">
            {document.aboutCompany.relevantServices.map((service, i) => (
              <li key={i}>{service}</li>
            ))}
          </ul>
          <p className="mt-3 text-xs">
            <span className="text-zinc-500">Contact: </span>
            <a
              href={document.aboutCompany.website}
              className="text-blue-400 hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              {document.aboutCompany.website}
            </a>
            {" · "}
            {document.aboutCompany.contactEmail}
          </p>
        </div>
      </PreviewSection>

      <PreviewSection title="Signature Page">
        <p>Client and company representative signature blocks included.</p>
      </PreviewSection>
    </div>
  );
}
