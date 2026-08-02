import type { Metadata } from "next";
import { ModulePlaceholder } from "@/components/app-shell/ModulePlaceholder";

export const metadata: Metadata = { title: "Email Center" };

export default function EmailPage() {
  return <ModulePlaceholder path="/app/email" />;
}
