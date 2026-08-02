import type { Metadata } from "next";
import { ModulePlaceholder } from "@/components/app-shell/ModulePlaceholder";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return <ModulePlaceholder path="/app/settings" />;
}
