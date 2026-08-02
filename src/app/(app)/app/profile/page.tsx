import type { Metadata } from "next";
import { ModulePlaceholder } from "@/components/app-shell/ModulePlaceholder";

export const metadata: Metadata = { title: "Profile" };

export default function ProfilePage() {
  return <ModulePlaceholder path="/app/profile" />;
}
