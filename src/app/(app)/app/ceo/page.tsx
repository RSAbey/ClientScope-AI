import type { Metadata } from "next";
import { ModulePlaceholder } from "@/components/app-shell/ModulePlaceholder";

export const metadata: Metadata = { title: "CEO Dashboard" };

export default function CeoPage() {
  return <ModulePlaceholder path="/app/ceo" />;
}
