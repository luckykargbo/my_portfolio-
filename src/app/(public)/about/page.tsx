import type { Metadata } from "next";
import { DynamicAboutView } from "@/features/about/about-view";

export const metadata: Metadata = {
  title: "About",
  description:
    "Biography, Limkokwing University Software Engineering education, journey milestones, and public appearances.",
};

export default function AboutPage() {
  return <DynamicAboutView />;
}
