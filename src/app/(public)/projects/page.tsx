import type { Metadata } from "next";
import { DynamicProjectsView } from "@/features/projects/projects-view";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Portfolio case studies featuring Vektolux alongside independent builds and university collaborations.",
};

export default function ProjectsPage() {
  return <DynamicProjectsView />;
}
