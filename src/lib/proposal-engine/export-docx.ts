import {
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from "docx";

import { proposalBranding } from "@/constants/proposal-pdf";
import type { ProposalDocument } from "@/types/proposal-document";

function heading(text: string, level: (typeof HeadingLevel)[keyof typeof HeadingLevel]) {
  return new Paragraph({ text, heading: level, spacing: { before: 240, after: 120 } });
}

function body(text: string) {
  return new Paragraph({
    children: [new TextRun({ text, size: 22 })],
    spacing: { after: 120 },
  });
}

function bullets(items: string[]) {
  return items.map(
    (item) =>
      new Paragraph({
        text: item,
        bullet: { level: 0 },
        spacing: { after: 80 },
      })
  );
}

function tableRow(cells: string[], header = false) {
  return new TableRow({
    children: cells.map(
      (text) =>
        new TableCell({
          children: [
            new Paragraph({
              children: [
                new TextRun({ text, bold: header, size: header ? 20 : 20 }),
              ],
            }),
          ],
        })
    ),
  });
}

function buildTable(headers: string[], rows: string[][]): Table {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      tableRow(headers, true),
      ...rows.map((row) => tableRow(row)),
    ],
  });
}

export async function exportProposalDocx(document: ProposalDocument): Promise<Blob> {
  const children: (Paragraph | Table)[] = [
    heading(proposalBranding.companyName, HeadingLevel.TITLE),
    heading(document.cover.proposalTitle, HeadingLevel.HEADING_1),
    body(`Proposal ID: ${document.cover.proposalId}`),
    body(`Client: ${document.cover.clientName}`),
    body(`Project: ${document.cover.projectName}`),
    body(`Date: ${document.cover.date}`),
    body(document.cover.confidentialNotice),
    new Paragraph({ text: "", pageBreakBefore: true }),

    heading("Chairman's Message", HeadingLevel.HEADING_1),
    ...document.chairmansMessage.split("\n\n").map((p) => body(p)),

    heading("Executive Summary", HeadingLevel.HEADING_1),
    body(document.executiveSummary),

    heading("Project Background", HeadingLevel.HEADING_1),
    body(document.projectBackground),

    heading("Business Objectives", HeadingLevel.HEADING_1),
    ...bullets(document.businessObjectives),

    heading("Proposed Solution", HeadingLevel.HEADING_1),
    body(document.proposedSolution),

    heading("Functional Requirements", HeadingLevel.HEADING_1),
    ...bullets(document.functionalRequirements),

    heading("Technical Architecture", HeadingLevel.HEADING_1),
    body(`Frontend: ${document.technicalArchitecture.frontend}`),
    body(`Backend: ${document.technicalArchitecture.backend}`),
    body(`Database: ${document.technicalArchitecture.database}`),
    body(`Hosting: ${document.technicalArchitecture.hosting}`),
    body(`Security: ${document.technicalArchitecture.security}`),

    heading("Development Roadmap", HeadingLevel.HEADING_1),
    buildTable(
      ["Phase", "Milestone", "Outcome"],
      document.developmentRoadmap.map((r) => [r.phase, r.milestone, r.outcome])
    ),
    new Paragraph({ text: "" }),

    heading("Project Timeline", HeadingLevel.HEADING_1),
    buildTable(
      ["Phase", "Task", "Duration", "Dependencies"],
      document.timeline.map((r) => [r.phase, r.task, r.duration, r.dependencies])
    ),
    body(`Total duration: ${document.totalDuration}`),

    heading("Cost Breakdown", HeadingLevel.HEADING_1),
    buildTable(
      ["Category", "Description", "Amount"],
      document.costBreakdown.map((r) => [r.category, r.description, r.amount])
    ),
    body(`Total investment: ${document.totalCost}`),

    heading("Deliverables", HeadingLevel.HEADING_1),
    ...bullets(document.deliverables),

    heading("Developer Guidelines", HeadingLevel.HEADING_1),
    heading("Folder Structure", HeadingLevel.HEADING_2),
    ...document.developerGuidelines.folderStructure.map((line) => body(line)),
    heading("Coding Standards", HeadingLevel.HEADING_2),
    ...bullets(document.developerGuidelines.codingStandards),
    heading("Database Recommendations", HeadingLevel.HEADING_2),
    ...bullets(document.developerGuidelines.databaseDesign),
    heading("Security Guidelines", HeadingLevel.HEADING_2),
    ...bullets(document.developerGuidelines.securityGuidelines),
    heading("Deployment Strategy", HeadingLevel.HEADING_2),
    ...bullets(document.developerGuidelines.deploymentStrategy),

    heading("Risks and Assumptions", HeadingLevel.HEADING_1),
    heading("Risks", HeadingLevel.HEADING_2),
    ...bullets(document.risksAndAssumptions.risks),
    heading("Assumptions", HeadingLevel.HEADING_2),
    ...bullets(document.risksAndAssumptions.assumptions),

    heading("Maintenance and Support", HeadingLevel.HEADING_1),
    ...bullets(document.maintenanceAndSupport),

    heading("Terms and Conditions", HeadingLevel.HEADING_1),
    ...bullets(document.termsAndConditions),

    heading("About the Consultant", HeadingLevel.HEADING_1),
    body(`${document.aboutConsultant.name} — ${document.aboutConsultant.title}`),
    body(document.aboutConsultant.introduction),
    body(document.aboutConsultant.experience),
    body(document.aboutConsultant.projectEngagement),
    heading("Specializations", HeadingLevel.HEADING_2),
    ...bullets(document.aboutConsultant.specializations),
    heading("Professional Profiles", HeadingLevel.HEADING_2),
    body(`Website: ${document.aboutConsultant.profiles.website}`),
    body(`LinkedIn: ${document.aboutConsultant.profiles.linkedin}`),
    body(`Facebook: ${document.aboutConsultant.profiles.facebook}`),

    heading(`About ${document.aboutCompany.name}`, HeadingLevel.HEADING_1),
    body(document.aboutCompany.description),
    heading("Services", HeadingLevel.HEADING_2),
    ...bullets(document.aboutCompany.services),
    heading("Relevant to This Project", HeadingLevel.HEADING_2),
    ...bullets(document.aboutCompany.relevantServices),
    heading("Contact Information", HeadingLevel.HEADING_2),
    body(`Company Website: ${document.aboutCompany.website}`),
    body(`Email: ${document.aboutCompany.contactEmail}`),
    body(`Company Motto: "${document.aboutCompany.motto}"`),

    heading("Signature Page", HeadingLevel.HEADING_1),
    body(
      `By signing below, both parties agree to the terms outlined in Proposal ${document.cover.proposalId}.`
    ),
    body("Client Representative"),
    body("Signature: ___________________________    Date: _______________"),
    body(document.cover.clientName),
    body("Company Representative"),
    body("Signature: ___________________________    Date: _______________"),
    body(proposalBranding.companyName),
  ];

  const doc = new Document({
    sections: [{ children }],
  });

  return Packer.toBlob(doc);
}

export async function downloadProposalDocx(
  document: ProposalDocument,
  filename: string
): Promise<void> {
  const blob = await exportProposalDocx(document);
  const url = URL.createObjectURL(blob);
  const anchor = window.document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}
