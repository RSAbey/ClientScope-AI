import type { Metadata } from "next";
import { ModulePlaceholder } from "@/components/app-shell/ModulePlaceholder";

export const metadata: Metadata = { title: "Contacts" };

export default function ContactsPage() {
  return <ModulePlaceholder path="/app/crm/contacts" />;
}
