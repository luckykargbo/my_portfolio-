"use client";

import { useState, type FormEvent } from "react";
import { useMutation, useQuery } from "convex/react";
import { z } from "zod";
import { Mail, MessageSquare, Send, ShieldCheck } from "lucide-react";
import { api } from "../../../convex/_generated/api";
import { useBackendStatus } from "@/components/providers/app-providers";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import {
  extractSocialLinks,
  formatWhatsappHref,
  type PublicSocialLinks,
} from "@/features/shared/public-helpers";

const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name (at least 2 characters)."),
  email: z.string().trim().email("Please enter a valid email address."),
  subject: z.string().trim().min(3, "Please enter a brief subject."),
  message: z
    .string()
    .trim()
    .min(10, "Please include at least 10 characters in your message."),
});

type FieldErrors = Partial<Record<keyof z.infer<typeof contactSchema>, string>>;

export interface ContactViewProps {
  publicEmail?: string;
  whatsapp?: string;
  socials?: PublicSocialLinks;
  onSubmitMessage?: (payload: {
    name: string;
    email: string;
    subject: string;
    message: string;
    honeypot?: string;
  }) => Promise<void>;
}

/**
 * Public Contact page with Zod validation, honeypot spam trap, and live
 * Convex submission when connected.
 */
export function ContactView({
  publicEmail,
  whatsapp,
  socials = {},
  onSubmitMessage,
}: ContactViewProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const socialEntries = [
    { label: "GitHub", href: socials.github },
    { label: "LinkedIn", href: socials.linkedin },
    { label: "X", href: socials.x },
    { label: "Instagram", href: socials.instagram },
    { label: "YouTube", href: socials.youtube },
  ].filter((item): item is { label: string; href: string } => Boolean(item.href));

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatusMessage(null);
    setErrorBanner(null);

    const parsed = contactSchema.safeParse({ name, email, subject, message });
    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof FieldErrors | undefined;
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setErrors(nextErrors);
      return;
    }

    setErrors({});

    if (!onSubmitMessage) {
      setStatusMessage(
        "Validation passed. Live Convex inbox delivery activates once NEXT_PUBLIC_CONVEX_URL is configured."
      );
      return;
    }

    setSubmitting(true);
    try {
      await onSubmitMessage({
        ...parsed.data,
        honeypot: honeypot || undefined,
      });
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
      setStatusMessage("Thank you — your message has been delivered securely.");
    } catch (err) {
      setErrorBanner(
        err instanceof Error
          ? err.message
          : "Unable to send your message right now. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="py-14 sm:py-20">
      <Container className="space-y-12">
        <header className="space-y-4">
          <Badge variant="accent">Contact</Badge>
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Get in Touch
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
            For software engineering opportunities, collaborations, or inquiries,
            send a message below or connect via confirmed direct channels.
          </p>
        </header>

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Card>
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                {/* Honeypot field hidden from human visitors */}
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="contact-website">Leave this blank</label>
                  <input
                    id="contact-website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-name"
                      className="block text-sm font-medium text-ink"
                    >
                      Name
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? "contact-name-error" : undefined}
                      placeholder="Your full name"
                      className="h-11 w-full rounded-xl border border-line bg-canvas px-3.5 text-sm text-ink placeholder:text-muted focus:border-accent focus:outline-none"
                    />
                    {errors.name ? (
                      <p id="contact-name-error" className="text-xs text-red-600">
                        {errors.name}
                      </p>
                    ) : null}
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-email"
                      className="block text-sm font-medium text-ink"
                    >
                      Email
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? "contact-email-error" : undefined}
                      placeholder="you@example.com"
                      className="h-11 w-full rounded-xl border border-line bg-canvas px-3.5 text-sm text-ink placeholder:text-muted focus:border-accent focus:outline-none"
                    />
                    {errors.email ? (
                      <p id="contact-email-error" className="text-xs text-red-600">
                        {errors.email}
                      </p>
                    ) : null}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-subject"
                    className="block text-sm font-medium text-ink"
                  >
                    Subject
                  </label>
                  <input
                    id="contact-subject"
                    name="subject"
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    aria-invalid={Boolean(errors.subject)}
                    aria-describedby={errors.subject ? "contact-subject-error" : undefined}
                    placeholder="Project inquiry, collaboration, or role"
                    className="h-11 w-full rounded-xl border border-line bg-canvas px-3.5 text-sm text-ink placeholder:text-muted focus:border-accent focus:outline-none"
                  />
                  {errors.subject ? (
                    <p id="contact-subject-error" className="text-xs text-red-600">
                      {errors.subject}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-message"
                    className="block text-sm font-medium text-ink"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={errors.message ? "contact-message-error" : undefined}
                    placeholder="Share context, timeline, or how I can help..."
                    className="w-full rounded-xl border border-line bg-canvas p-3.5 text-sm text-ink placeholder:text-muted focus:border-accent focus:outline-none"
                  />
                  {errors.message ? (
                    <p id="contact-message-error" className="text-xs text-red-600">
                      {errors.message}
                    </p>
                  ) : null}
                </div>

                {errorBanner ? (
                  <div
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
                  >
                    {errorBanner}
                  </div>
                ) : null}

                {statusMessage ? (
                  <div
                    role="status"
                    className="rounded-xl border border-accent/20 bg-accent-soft px-4 py-3 text-sm text-ink"
                  >
                    {statusMessage}
                  </div>
                ) : null}

                <Button type="submit" size="lg" disabled={submitting}>
                  <Send className="h-4 w-4" aria-hidden="true" />
                  {submitting ? "Sending..." : "Send Message"}
                </Button>
              </form>
            </Card>
          </div>

          <div className="space-y-5 lg:col-span-5">
            <Card className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-ink">
                <Mail className="h-4 w-4 text-accent" aria-hidden="true" />
                Direct Email
              </div>
              {publicEmail ? (
                <a
                  href={`mailto:${publicEmail}`}
                  className="inline-flex text-sm font-medium text-accent hover:underline"
                >
                  {publicEmail}
                </a>
              ) : (
                <p className="text-sm text-muted">
                  Pending owner confirmation. Once supplied or set in Profile
                  Settings, your direct email link will appear here.
                </p>
              )}
            </Card>

            <Card className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-ink">
                <MessageSquare className="h-4 w-4 text-accent" aria-hidden="true" />
                WhatsApp &amp; Social Profiles
              </div>
              {whatsapp || socialEntries.length > 0 ? (
                <div className="flex flex-wrap gap-3 text-sm">
                  {whatsapp ? (
                    <a
                      href={formatWhatsappHref(whatsapp)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg border border-line px-3 py-1.5 font-medium text-ink hover:bg-surface"
                    >
                      WhatsApp
                    </a>
                  ) : null}
                  {socialEntries.map((item) => (
                    <a
                      key={item.label}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg border border-line px-3 py-1.5 font-medium text-ink hover:bg-surface"
                    >
                      {item.label}
                    </a>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted">
                  Unconfigured social and WhatsApp links stay hidden until added
                  by you in the CMS so visitors never hit broken links.
                </p>
              )}
            </Card>

            <Card className="space-y-2 bg-surface/70">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-accent">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                Privacy &amp; Security
              </div>
              <p className="text-xs leading-relaxed text-muted">
                Incoming messages are stored privately in Convex and visible only
                to authenticated owner accounts inside the private dashboard.
              </p>
            </Card>
          </div>
        </div>
      </Container>
    </div>
  );
}

function ConnectedContactView() {
  const profile = useQuery(api.profile.getPublicProfile);
  const settings = useQuery(api.siteSettings.getPublicSiteSettings);
  const submitMessage = useMutation(api.contactMessages.submitContactMessage);
  const { socials } = extractSocialLinks(settings);

  return (
    <ContactView
      publicEmail={profile?.publicEmail}
      whatsapp={profile?.whatsapp}
      socials={socials}
      onSubmitMessage={async (payload) => {
        await submitMessage(payload);
      }}
    />
  );
}

export function DynamicContactView() {
  const { isConvexConfigured } = useBackendStatus();
  if (isConvexConfigured) {
    return <ConnectedContactView />;
  }
  return <ContactView />;
}
