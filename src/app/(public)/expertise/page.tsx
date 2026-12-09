import type { Metadata } from "next";
import { DynamicExpertiseView } from "@/features/expertise/expertise-view";

export const metadata: Metadata = {
  title: "Expertise",
  description:
    "Six core professional disciplines and owner-curated technology stack across software, mobile, security, data, design, and media.",
};

export default function ExpertisePage() {
  return <DynamicExpertiseView />;
}
