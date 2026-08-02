import type { Metadata } from "next";
import { ModulePlaceholder } from "@/components/app-shell/ModulePlaceholder";

export const metadata: Metadata = { title: "Meetings" };

export default function MeetingsPage() {
  return <ModulePlaceholder path="/app/crm/meetings" />;
}
