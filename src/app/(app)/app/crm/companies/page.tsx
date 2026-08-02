import type { Metadata } from "next";
import { ModulePlaceholder } from "@/components/app-shell/ModulePlaceholder";

export const metadata: Metadata = { title: "Companies" };

export default function CompaniesPage() {
  return <ModulePlaceholder path="/app/crm/companies" />;
}
