import type { Metadata } from "next";
import { ModulePlaceholder } from "@/components/app-shell/ModulePlaceholder";

export const metadata: Metadata = { title: "Projects" };

export default function ProjectsPage() {
  return <ModulePlaceholder path="/app/projects" />;
}
