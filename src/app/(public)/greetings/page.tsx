import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Container } from "@/components/ui/container";
import {
  GREETING_FORMAT_LABELS,
  GreetingCardVisual,
  OCCASION_STYLES,
  SendToFriendBar,
  type GreetingFormat,
  type GreetingOccasion,
} from "@/components/shared/greeting-card-studio";
import { TrackedPassViewer } from "@/components/shared/tracked-pass-viewer";

export const metadata: Metadata = {
  title: "Holiday Greeting & Digital Invitation",
  description: "Personal holiday greeting card, gift box, storybook, and event invitation pass.",
};

interface GreetingsPageProps {
  searchParams: Promise<{
    pass?: string;
    host?: string;
    occasion?: string;
    format?: string;
    year?: string;
    to?: string;
    title?: string;
    msg?: string;
    msg2?: string;
    photos?: string;
    voice?: string;
    brand?: string;
    logo?: string;
    from?: string;
    date?: string;
    exp?: string;
    venue?: string;
    code?: string;
  }>;
}

export default async function GreetingsPage({
  searchParams,
}: GreetingsPageProps) {
  const params = await searchParams;
  if (params.pass || params.host) {
    return (
      <div className="py-14 sm:py-24">
        <Container className="max-w-3xl space-y-6">
          <TrackedPassViewer passCode={params.pass} hostBatch={params.host} />
          <div className="text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Visit Portfolio
            </Link>
          </div>
        </Container>
      </div>
    );
  }

  const occasionKey = (
    params.occasion && params.occasion in OCCASION_STYLES
      ? params.occasion
      : "new-year"
  ) as GreetingOccasion;
  const formatKey = (
    params.format && params.format in GREETING_FORMAT_LABELS
      ? params.format
      : "gift-box"
  ) as GreetingFormat;
  const year = params.year?.slice(0, 12) || "2027";
  const style = OCCASION_STYLES[occasionKey];
  const photoUrls = (params.photos ?? "")
    .split(",")
    .map((u) => u.trim())
    .filter((u) => /^https?:\/\//i.test(u))
    .slice(0, 4);
  const logoUrl =
    params.logo && /^https?:\/\//i.test(params.logo.trim())
      ? params.logo.trim()
      : undefined;
  const voiceUrl =
    params.voice && /^https?:\/\//i.test(params.voice.trim())
      ? params.voice.trim()
      : undefined;

  const cardData = {
    occasion: occasionKey,
    format: formatKey,
    year,
    recipient: params.to?.slice(0, 80) || "Dear Friend",
    title: params.title?.slice(0, 120) || style.defaultTitle(year),
    message: params.msg?.slice(0, 500) || style.defaultMessage(year),
    secondPageMessage: params.msg2?.slice(0, 400),
    photoUrls,
    voiceUrl,
    brandName: params.brand?.slice(0, 80),
    logoUrl,
    sender: params.from?.slice(0, 80) || "Lucky",
    eventDate: params.date?.slice(0, 80),
    expiresAt:
      params.exp && /^\d{4}-\d{2}-\d{2}$/.test(params.exp)
        ? params.exp
        : undefined,
    venue: params.venue?.slice(0, 100),
    ticketCode: params.code?.slice(0, 40),
  };

  return (
    <div className="py-14 sm:py-24">
      <Container className="max-w-3xl space-y-6">
        <GreetingCardVisual data={cardData} />
        <SendToFriendBar
          defaultOccasion={occasionKey}
          defaultFormat={formatKey}
          defaultYear={year}
        />
        <div className="text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Visit Portfolio
          </Link>
        </div>
      </Container>
    </div>
  );
}
