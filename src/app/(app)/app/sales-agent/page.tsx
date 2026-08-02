import type { Metadata } from "next";
import { ModulePlaceholder } from "@/components/app-shell/ModulePlaceholder";

export const metadata: Metadata = { title: "AI Sales Agent" };

export default function SalesAgentPage() {
  return <ModulePlaceholder path="/app/sales-agent" />;
}
