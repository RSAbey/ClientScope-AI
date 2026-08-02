import type { Metadata } from "next";
import { ModulePlaceholder } from "@/components/app-shell/ModulePlaceholder";

export const metadata: Metadata = { title: "CRM" };

export default function CrmPage() {
  return <ModulePlaceholder path="/app/crm" />;
}
