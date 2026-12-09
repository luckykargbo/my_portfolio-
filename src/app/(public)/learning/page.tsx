import type { Metadata } from "next";
import { DynamicLearningView } from "@/features/learning/learning-view";

export const metadata: Metadata = {
  title: "Learning Hub",
  description:
    "Optional tutorials, project walkthroughs, and engineering documentation.",
};

export default function LearningPage() {
  return <DynamicLearningView />;
}
