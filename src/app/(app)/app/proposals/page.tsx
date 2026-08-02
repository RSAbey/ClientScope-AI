import type { Metadata } from "next";
import { ModulePlaceholder } from "@/components/app-shell/ModulePlaceholder";

export const metadata: Metadata = { title: "Proposal Center" };

export default function ProposalsPage() {
  return <ModulePlaceholder path="/app/proposals" />;
}
