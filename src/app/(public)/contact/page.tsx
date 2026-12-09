import type { Metadata } from "next";
import { DynamicContactView } from "@/features/contact/contact-view";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact form, email, WhatsApp, and social channels for software engineering and collaboration inquiries.",
};

export default function ContactPage() {
  return <DynamicContactView />;
}
