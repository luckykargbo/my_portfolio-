import type { Metadata } from "next";
import { DynamicHomeView } from "@/features/home/home-view";

export const metadata: Metadata = {
  title: "Home",
  description:
    "Personal digital portfolio featuring software engineering, mobile development, UI/UX design, cybersecurity, data analytics, media management, and Vektolux.",
};

export default function HomePage() {
  return <DynamicHomeView />;
}
