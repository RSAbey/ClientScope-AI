import { jsPDF } from "jspdf";

import { proposalBranding } from "@/constants/proposal-pdf";
import type { ProposalDocument } from "@/types/proposal-document";

const MARGIN = 18;
const PAGE_W = 210;
const PAGE_H = 297;
const CONTENT_W = PAGE_W - MARGIN * 2;
const HEADER_H = 14;
const FOOTER_Y = PAGE_H - 10;

const C = {
  primary: [37, 99, 235] as [number, number, number],
  dark: [15, 23, 42] as [number, number, number],
  text: [30, 41, 59] as [number, number, number],
  muted: [100, 116, 139] as [number, number, number],
  line: [226, 232, 240] as [number, number, number],
  white: [255, 255, 255] as [number, number, number],
  bg: [248, 250, 252] as [number, number, number],
};

type TableColumn = { header: string; width: number; key: string };

class ProposalPdfExporter {
  private doc: jsPDF;
  private y = MARGIN;
  private pageNum = 1;
  private projectName = "";

  constructor() {
    this.doc = new jsPDF({ unit: "mm", format: "a4" });
  }

  export(document: ProposalDocument): jsPDF {
    this.projectName = document.cover.projectName;
    this.addCover(document);
    this.doc.addPage();
    this.pageNum = 2;
    this.y = MARGIN + HEADER_H;
    this.drawRunningHeader();

    this.addSectionTitle("Chairman's Message");
    this.addParagraph(document.chairmansMessage);

    this.addSectionTitle("Executive Summary");
    this.addParagraph(document.executiveSummary);

    this.addSectionTitle("Project Background");
    this.addParagraph(document.projectBackground);

    this.addSectionTitle("Business Objectives");
    this.addBulletList(document.businessObjectives);

    this.addSectionTitle("Proposed Solution");
    this.addParagraph(document.proposedSolution);

    this.addSectionTitle("Functional Requirements");
    this.addBulletList(document.functionalRequirements);

    this.addSectionTitle("Technical Architecture");
    this.addLabelValue("Frontend", document.technicalArchitecture.frontend);
    this.addLabelValue("Backend", document.technicalArchitecture.backend);
    this.addLabelValue("Database", document.technicalArchitecture.database);
    this.addLabelValue("Hosting", document.technicalArchitecture.hosting);
    this.addLabelValue("Security", document.technicalArchitecture.security);

    this.addSectionTitle("Development Roadmap");
    this.addTable(
      [
        { header: "Phase", width: 40, key: "phase" },
        { header: "Milestone", width: 65, key: "milestone" },
        { header: "Outcome", width: 65, key: "outcome" },
      ],
      document.developmentRoadmap
    );

    this.addSectionTitle("Project Timeline");
    this.addTable(
      [
        { header: "Phase", width: 32, key: "phase" },
        { header: "Task", width: 68, key: "task" },
        { header: "Duration", width: 28, key: "duration" },
        { header: "Dependencies", width: 42, key: "dependencies" },
      ],
      document.timeline
    );
    this.addSmallText(`Total duration: ${document.totalDuration}`);

    this.addSectionTitle("Cost Breakdown");
    this.addTable(
      [
        { header: "Category", width: 28, key: "category" },
        { header: "Description", width: 102, key: "description" },
        { header: "Amount", width: 40, key: "amount" },
      ],
      document.costBreakdown
    );
    this.addSmallText(`Total investment: ${document.totalCost}`);

    this.addSectionTitle("Deliverables");
    this.addBulletList(document.deliverables);

    this.addSectionTitle("Developer Guidelines");
    this.addSubheading("Folder Structure");
    this.addMonoList(document.developerGuidelines.folderStructure);
    this.addSubheading("Coding Standards");
    this.addBulletList(document.developerGuidelines.codingStandards);
    this.addSubheading("Database Recommendations");
    this.addBulletList(document.developerGuidelines.databaseDesign);
    this.addSubheading("Security Guidelines");
    this.addBulletList(document.developerGuidelines.securityGuidelines);
    this.addSubheading("Deployment Strategy");
    this.addBulletList(document.developerGuidelines.deploymentStrategy);

    this.addSectionTitle("Risks and Assumptions");
    this.addSubheading("Risks");
    this.addBulletList(document.risksAndAssumptions.risks);
    this.addSubheading("Assumptions");
    this.addBulletList(document.risksAndAssumptions.assumptions);

    this.addSectionTitle("Maintenance and Support");
    this.addBulletList(document.maintenanceAndSupport);

    this.addSectionTitle("Terms and Conditions");
    this.addBulletList(document.termsAndConditions);

    this.addAboutProfilesSection(document);
    this.addSignaturePage(document);
    this.paintFooters();

    return this.doc;
  }

  private addCover(document: ProposalDocument): void {
    const { doc } = this;
    doc.setFillColor(...C.dark);
    doc.rect(0, 0, PAGE_W, PAGE_H, "F");
    doc.setFillColor(...C.primary);
    doc.rect(0, 0, PAGE_W, 6, "F");

    doc.setFillColor(...C.white);
    doc.roundedRect(MARGIN, 30, 22, 22, 3, 3, "F");
    doc.setTextColor(...C.dark);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("360", MARGIN + 11, 43, { align: "center" });

    doc.setTextColor(...C.white);
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(proposalBranding.companyName, MARGIN, 65);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(26);
    doc.text(document.cover.proposalTitle, MARGIN, 95);

    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(203, 213, 225);
    const meta = [
      ["Proposal ID", document.cover.proposalId],
      ["Client", document.cover.clientName],
      ["Project", document.cover.projectName],
      ["Date", document.cover.date],
    ];
    let metaY = 115;
    for (const [label, value] of meta) {
      doc.setFont("helvetica", "bold");
      doc.text(`${label}:`, MARGIN, metaY);
      doc.setFont("helvetica", "normal");
      const lines = doc.splitTextToSize(value, CONTENT_W - 35);
      doc.text(lines, MARGIN + 35, metaY);
      metaY += lines.length * 6 + 4;
    }

    doc.setFontSize(9);
    doc.setTextColor(148, 163, 184);
    const notice = doc.splitTextToSize(document.cover.confidentialNotice, CONTENT_W);
    doc.text(notice, MARGIN, PAGE_H - 35);
    doc.text(
      `${proposalBranding.email}  |  ${proposalBranding.website}`,
      MARGIN,
      PAGE_H - 22
    );
  }

  private drawRunningHeader(): void {
    const { doc } = this;
    doc.setFillColor(...C.bg);
    doc.rect(0, 0, PAGE_W, HEADER_H, "F");
    doc.setDrawColor(...C.line);
    doc.line(MARGIN, HEADER_H, PAGE_W - MARGIN, HEADER_H);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(...C.dark);
    doc.text(proposalBranding.companyName, MARGIN, 9);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...C.muted);
    doc.text(this.projectName, PAGE_W - MARGIN, 9, { align: "right" });
  }

  private paintFooters(): void {
    const total = this.doc.getNumberOfPages();
    for (let p = 2; p <= total; p++) {
      this.doc.setPage(p);
      this.doc.setDrawColor(...C.line);
      this.doc.line(MARGIN, FOOTER_Y - 3, PAGE_W - MARGIN, FOOTER_Y - 3);
      this.doc.setFontSize(8);
      this.doc.setTextColor(...C.muted);
      this.doc.text(proposalBranding.companyName, MARGIN, FOOTER_Y);
      this.doc.text(`Page ${p} of ${total}`, PAGE_W - MARGIN, FOOTER_Y, {
        align: "right",
      });
    }
  }

  private ensureSpace(h: number): void {
    if (this.y + h <= FOOTER_Y - 6) return;
    this.doc.addPage();
    this.pageNum += 1;
    this.y = MARGIN + HEADER_H;
    this.drawRunningHeader();
  }

  private addSectionTitle(title: string): void {
    this.ensureSpace(16);
    this.doc.setFillColor(...C.primary);
    this.doc.rect(MARGIN, this.y - 3, 2.5, 9, "F");
    this.doc.setFont("helvetica", "bold");
    this.doc.setFontSize(13);
    this.doc.setTextColor(...C.dark);
    this.doc.text(title, MARGIN + 5, this.y + 3);
    this.y += 12;
  }

  private addSubheading(title: string): void {
    this.ensureSpace(10);
    this.doc.setFont("helvetica", "bold");
    this.doc.setFontSize(10);
    this.doc.setTextColor(...C.text);
    this.doc.text(title, MARGIN, this.y);
    this.y += 7;
  }

  private addParagraph(text: string): void {
    this.doc.setFont("helvetica", "normal");
    this.doc.setFontSize(10);
    this.doc.setTextColor(...C.text);
    for (const para of text.split(/\n\n+/)) {
      for (const line of this.doc.splitTextToSize(para.trim(), CONTENT_W)) {
        this.ensureSpace(6);
        this.doc.text(line, MARGIN, this.y);
        this.y += 5;
      }
      this.y += 2;
    }
    this.y += 3;
  }

  private addLabelValue(label: string, value: string): void {
    this.ensureSpace(8);
    this.doc.setFont("helvetica", "bold");
    this.doc.setFontSize(9);
    this.doc.setTextColor(...C.dark);
    this.doc.text(`${label}:`, MARGIN, this.y);
    this.y += 5;
    this.doc.setFont("helvetica", "normal");
    this.doc.setTextColor(...C.text);
    for (const line of this.doc.splitTextToSize(value, CONTENT_W - 4)) {
      this.ensureSpace(5);
      this.doc.text(line, MARGIN + 4, this.y);
      this.y += 4.5;
    }
    this.y += 2;
  }

  private addBulletList(items: string[]): void {
    this.doc.setFont("helvetica", "normal");
    this.doc.setFontSize(10);
    this.doc.setTextColor(...C.text);
    for (const item of items) {
      for (const line of this.doc.splitTextToSize(`- ${item}`, CONTENT_W - 4)) {
        this.ensureSpace(5);
        this.doc.text(line, MARGIN + 2, this.y);
        this.y += 4.8;
      }
      this.y += 1;
    }
    this.y += 2;
  }

  private addMonoList(items: string[]): void {
    this.doc.setFont("courier", "normal");
    this.doc.setFontSize(8.5);
    this.doc.setTextColor(...C.text);
    for (const item of items) {
      this.ensureSpace(5);
      this.doc.text(item, MARGIN + 2, this.y);
      this.y += 4.5;
    }
    this.doc.setFont("helvetica", "normal");
    this.y += 3;
  }

  private addSmallText(text: string): void {
    this.ensureSpace(6);
    this.doc.setFont("helvetica", "italic");
    this.doc.setFontSize(9);
    this.doc.setTextColor(...C.muted);
    this.doc.text(text, MARGIN, this.y);
    this.y += 8;
  }

  private addTable<T extends object>(columns: TableColumn[], rows: T[]): void {
    const headerH = 8;
    this.ensureSpace(headerH + 4);
    let x = MARGIN;
    this.doc.setFillColor(...C.dark);
    this.doc.rect(MARGIN, this.y - 4, CONTENT_W, headerH, "F");
    this.doc.setFont("helvetica", "bold");
    this.doc.setFontSize(8);
    this.doc.setTextColor(...C.white);
    for (const col of columns) {
      this.doc.text(col.header, x + 2, this.y);
      x += col.width;
    }
    this.y += headerH;

    for (const row of rows) {
      const cellLines = columns.map((col) =>
        this.doc.splitTextToSize(
          String((row as Record<string, unknown>)[col.key] ?? ""),
          col.width - 4
        )
      );
      const rowH = Math.max(...cellLines.map((l) => l.length), 1) * 4.2 + 4;
      this.ensureSpace(rowH);
      const startY = this.y;
      this.doc.setDrawColor(...C.line);
      this.doc.rect(MARGIN, startY - 3, CONTENT_W, rowH);
      x = MARGIN;
      this.doc.setFont("helvetica", "normal");
      this.doc.setFontSize(8);
      this.doc.setTextColor(...C.text);
      for (let i = 0; i < columns.length; i++) {
        cellLines[i].forEach((line: string, li: number) => {
          this.doc.text(line, x + 2, startY + li * 4.2);
        });
        x += columns[i].width;
      }
      this.y = startY - 3 + rowH + 1;
    }
    this.y += 4;
  }

  private addAboutProfilesSection(document: ProposalDocument): void {
    const { aboutConsultant, aboutCompany } = document;

    this.addSectionTitle("About the Consultant");
    this.addProfileCard(aboutConsultant.name, aboutConsultant.title, () => {
      this.addParagraph(aboutConsultant.introduction);
      this.addParagraph(aboutConsultant.experience);
      this.addParagraph(aboutConsultant.projectEngagement);
      this.addSubheading("Specializations");
      this.addBulletList(aboutConsultant.specializations);
      this.addSubheading("Professional Profiles");
      this.addLabelValue("Website", aboutConsultant.profiles.website);
      this.addLabelValue("LinkedIn", aboutConsultant.profiles.linkedin);
      this.addLabelValue("Facebook", aboutConsultant.profiles.facebook);
    });

    this.addSectionTitle(`About ${aboutCompany.name}`);
    this.addProfileCard(aboutCompany.name, aboutCompany.motto, () => {
      this.addParagraph(aboutCompany.description);
      this.addSubheading("Services");
      this.addBulletList(aboutCompany.services);
      if (aboutCompany.relevantServices.length > 0) {
        this.addSubheading("Relevant to This Project");
        this.addBulletList(aboutCompany.relevantServices);
      }
      this.addSubheading("Contact Information");
      this.addLabelValue("Company Website", aboutCompany.website);
      this.addLabelValue("Email", aboutCompany.contactEmail);
      this.addLabelValue("Website", aboutCompany.contactWebsite);
    });
  }

  private addProfileCard(
    title: string,
    subtitle: string,
    renderContent: () => void
  ): void {
    const cardTop = this.y;
    this.ensureSpace(20);

    this.doc.setFillColor(...C.bg);
    this.doc.setDrawColor(...C.primary);
    this.doc.setLineWidth(0.4);
    this.doc.roundedRect(MARGIN, cardTop, CONTENT_W, 18, 1, 1, "FD");
    this.doc.setFillColor(...C.primary);
    this.doc.roundedRect(MARGIN, cardTop, 18, 18, 2, 2, "F");
    this.doc.setTextColor(...C.white);
    this.doc.setFont("helvetica", "bold");
    this.doc.setFontSize(11);
    this.doc.text("360", MARGIN + 9, cardTop + 11, { align: "center" });

    this.doc.setTextColor(...C.dark);
    this.doc.setFont("helvetica", "bold");
    this.doc.setFontSize(11);
    this.doc.text(title, MARGIN + 22, cardTop + 7);
    this.doc.setFont("helvetica", "italic");
    this.doc.setFontSize(8.5);
    this.doc.setTextColor(...C.muted);
    const subtitleLines = this.doc.splitTextToSize(subtitle, CONTENT_W - 26);
    subtitleLines.forEach((line: string, index: number) => {
      this.doc.text(line, MARGIN + 22, cardTop + 13 + index * 4);
    });

    this.y = cardTop + 22;
    this.doc.setDrawColor(...C.line);
    this.doc.setLineWidth(0.2);
    this.doc.line(MARGIN, this.y, MARGIN + CONTENT_W, this.y);
    this.y += 6;

    renderContent();
    this.y += 4;
  }

  private addSignaturePage(document: ProposalDocument): void {
    this.doc.addPage();
    this.pageNum += 1;
    this.y = MARGIN + HEADER_H;
    this.drawRunningHeader();
    this.addSectionTitle("Signature Page");
    this.addParagraph(
      `By signing below, both parties agree to the terms outlined in Proposal ${document.cover.proposalId} for ${document.cover.projectName}.`
    );

    const blocks = [
      { title: "Client Representative", name: document.cover.clientName },
      { title: "Company Representative", name: proposalBranding.companyName },
    ];

    for (const block of blocks) {
      this.ensureSpace(40);
      this.doc.setFont("helvetica", "bold");
      this.doc.setFontSize(10);
      this.doc.text(block.title, MARGIN, this.y);
      this.y += 20;
      this.doc.setDrawColor(...C.text);
      this.doc.line(MARGIN, this.y, MARGIN + 80, this.y);
      this.y += 6;
      this.doc.setFont("helvetica", "normal");
      this.doc.setFontSize(9);
      this.doc.text("Signature", MARGIN, this.y);
      this.y += 12;
      this.doc.line(MARGIN, this.y, MARGIN + 80, this.y);
      this.y += 6;
      this.doc.text("Name / Date", MARGIN, this.y);
      this.y += 6;
      this.doc.setFont("helvetica", "italic");
      this.doc.text(block.name, MARGIN, this.y);
      this.y += 16;
    }
  }
}

export function exportProposalPdf(document: ProposalDocument): jsPDF {
  return new ProposalPdfExporter().export(document);
}

export function downloadProposalPdfV2(document: ProposalDocument, filename: string): void {
  exportProposalPdf(document).save(filename);
}
