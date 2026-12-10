"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { useMutation } from "convex/react";
import {
  BookOpen,
  Cake,
  Check,
  Copy,
  Gift,
  Heart,
  Lock,
  Mail,
  MessageCircle,
  QrCode,
  Send,
  Sparkles,
  Ticket,
  Volume2,
} from "lucide-react";
import { api } from "../../../convex/_generated/api";
import { cn } from "@/lib/cn";
import { useBackendStatus } from "@/components/providers/app-providers";
import { VoiceNoteRecorder } from "@/components/shared/voice-note-recorder";
import {
  createLightningEngine,
  prefersReducedMotion,
  type LightningEngine,
} from "@/components/effects/lightning-engine";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  AdminField,
  AdminInput,
  AdminSelect,
  AdminTextarea,
} from "@/features/admin/components/admin-form-fields";

export type GreetingOccasion =
  | "new-year"
  | "christmas"
  | "valentine"
  | "birthday"
  | "mothers-day"
  | "fathers-day"
  | "besties"
  | "halloween"
  | "prank"
  | "hacking-prank"
  | "eid"
  | "easter"
  | "invitation";

export type GreetingFormat = "gift-box" | "storybook" | "ticket";

export const GREETING_FORMAT_LABELS: Record<GreetingFormat, string> = {
  "gift-box": "Interactive Gift Box (Tap to Unwrap)",
  storybook: "Interactive Storybook (Tap & Flip Pages)",
  ticket: "Festive Card / Invitation Ticket",
};

export interface GreetingCardData {
  occasion: GreetingOccasion;
  format?: GreetingFormat;
  year: string;
  recipient: string;
  title: string;
  message: string;
  secondPageMessage?: string;
  photoUrls?: string[];
  voiceUrl?: string;
  brandName?: string;
  logoUrl?: string;
  sender: string;
  eventDate?: string;
  expiresAt?: string;
  venue?: string;
  ticketCode?: string;
}

export const OCCASION_STYLES: Record<
  GreetingOccasion,
  {
    label: string;
    badge: string;
    gradient: string;
    accentText: string;
    borderClass: string;
    defaultTitle: (year: string) => string;
    defaultMessage: (year: string) => string;
  }
> = {
  "new-year": {
    label: "Happy New Year (Any Future Year)",
    badge: "New Year Celebration",
    gradient: "from-slate-950 via-indigo-950 to-slate-900 text-white",
    accentText: "text-amber-300",
    borderClass: "border-amber-400/50",
    defaultTitle: (year) => `Happy New Year ${year}!`,
    defaultMessage: (year) =>
      `Wishing you peace, breakthroughs, good health, and remarkable achievements throughout ${year}.`,
  },
  christmas: {
    label: "Merry Christmas",
    badge: "Season's Greetings",
    gradient: "from-emerald-950 via-red-950 to-emerald-950 text-white",
    accentText: "text-amber-200",
    borderClass: "border-red-400/50",
    defaultTitle: () => "Merry Christmas!",
    defaultMessage: () =>
      "Wishing you and your loved ones warmth, joy, laughter, and a bright holiday season.",
  },
  valentine: {
    label: "Happy Valentine's Day",
    badge: "Valentine's Wish",
    gradient: "from-rose-950 via-pink-950 to-red-950 text-white",
    accentText: "text-pink-300",
    borderClass: "border-pink-400/60",
    defaultTitle: () => "Happy Valentine's Day!",
    defaultMessage: () =>
      "Sending warm love, appreciation, and heartfelt wishes on this special Valentine's Day.",
  },
  birthday: {
    label: "Happy Birthday Wish / Ticket",
    badge: "Birthday Celebration Pass",
    gradient: "from-purple-950 via-fuchsia-950 to-amber-950 text-white",
    accentText: "text-amber-300",
    borderClass: "border-amber-400/60",
    defaultTitle: () => "Happy Birthday!",
    defaultMessage: () =>
      "Wishing you an unforgettable birthday filled with joy, laughter, great health, and new milestones ahead.",
  },
  "mothers-day": {
    label: "Happy Mother's Day",
    badge: "Mother's Day Tribute",
    gradient: "from-rose-950 via-pink-900 to-amber-950 text-white",
    accentText: "text-rose-200",
    borderClass: "border-rose-300/60",
    defaultTitle: () => "Happy Mother's Day!",
    defaultMessage: () =>
      "Thank you for your endless love, strength, sacrifice, and guidance. Celebrating you today and always.",
  },
  "fathers-day": {
    label: "Happy Father's Day",
    badge: "Father's Day Tribute",
    gradient: "from-slate-950 via-blue-950 to-indigo-950 text-white",
    accentText: "text-sky-300",
    borderClass: "border-sky-400/50",
    defaultTitle: () => "Happy Father's Day!",
    defaultMessage: () =>
      "Thank you for your wisdom, steady support, and leadership. Wishing you strength, peace, and happiness.",
  },
  besties: {
    label: "Best Friends / Besties Day",
    badge: "Besties Forever Book",
    gradient: "from-indigo-950 via-violet-950 to-pink-950 text-white",
    accentText: "text-amber-300",
    borderClass: "border-violet-400/60",
    defaultTitle: () => "Happy Best Friends Day!",
    defaultMessage: () =>
      "Here's to every laugh, late-night conversation, and unforgettable memory. Grateful to have you as a true friend!",
  },
  halloween: {
    label: "Halloween Spooky Surprise",
    badge: "Trick or Treat Surprise",
    gradient: "from-zinc-950 via-orange-950 to-purple-950 text-white",
    accentText: "text-orange-400",
    borderClass: "border-orange-500/60",
    defaultTitle: () => "Happy Halloween! BOO!",
    defaultMessage: () =>
      "Spooky sparks, glowing pumpkins, and a fun Halloween surprise sent straight to you!",
  },
  prank: {
    label: "Friendly Prank Surprise",
    badge: "Mystery Surprise Box",
    gradient: "from-slate-950 via-amber-950 to-red-950 text-white",
    accentText: "text-yellow-300",
    borderClass: "border-yellow-400/60",
    defaultTitle: () => "GOTCHA! Surprise Prank!",
    defaultMessage: () =>
      "Thought it was a secret prize? Just a playful prank to make you smile today — tap again for more sparks!",
  },
  "hacking-prank": {
    label: "Matrix Hacking Prank (Harmless Fun)",
    badge: "SYS://TERMINAL_PRANK",
    gradient: "from-black via-emerald-950 to-black text-emerald-200",
    accentText: "text-emerald-400",
    borderClass: "border-emerald-400/70",
    defaultTitle: () => "ACCESS GRANTED... JUST KIDDING!",
    defaultMessage: () =>
      "Relax — this is 100% harmless! Just a friendly Matrix terminal prank from your tech friend. Tap anywhere for electric sparks.",
  },
  eid: {
    label: "Eid Mubarak / Muslim Day",
    badge: "Eid Celebration",
    gradient: "from-emerald-950 via-teal-950 to-slate-950 text-white",
    accentText: "text-amber-300",
    borderClass: "border-emerald-400/50",
    defaultTitle: () => "Eid Mubarak!",
    defaultMessage: () =>
      "May this blessed occasion bring peace, joy, prosperity, and countless blessings to you and your family.",
  },
  easter: {
    label: "Happy Easter",
    badge: "Spring Renewal",
    gradient: "from-violet-950 via-fuchsia-950 to-indigo-950 text-white",
    accentText: "text-pink-200",
    borderClass: "border-pink-300/50",
    defaultTitle: () => "Happy Easter!",
    defaultMessage: () =>
      "Wishing you hope, renewal, and bright moments with family and friends this Easter.",
  },
  invitation: {
    label: "VIP Ticket / Event Invitation",
    badge: "Official Invitation Pass",
    gradient: "from-zinc-950 via-neutral-900 to-zinc-950 text-white",
    accentText: "text-red-400",
    borderClass: "border-red-500/50",
    defaultTitle: (year) => `You're Invited · ${year}`,
    defaultMessage: () =>
      "You are warmly invited to join us. Present this digital pass upon arrival.",
  },
};

export function buildGreetingShareUrl(
  origin: string,
  data: GreetingCardData
): string {
  const params = new URLSearchParams();
  params.set("occasion", data.occasion);
  if (data.format) params.set("format", data.format);
  if (data.year.trim()) params.set("year", data.year.trim());
  if (data.recipient.trim()) params.set("to", data.recipient.trim());
  if (data.title.trim()) params.set("title", data.title.trim());
  if (data.message.trim()) params.set("msg", data.message.trim());
  if (data.secondPageMessage?.trim()) params.set("msg2", data.secondPageMessage.trim());
  if (data.photoUrls && data.photoUrls.length > 0) {
    params.set("photos", data.photoUrls.slice(0, 4).join(","));
  }
  if (data.voiceUrl && /^https?:\/\//i.test(data.voiceUrl.trim())) {
    params.set("voice", data.voiceUrl.trim());
  }
  if (data.brandName?.trim()) params.set("brand", data.brandName.trim());
  if (data.logoUrl?.trim()) params.set("logo", data.logoUrl.trim());
  if (data.sender.trim()) params.set("from", data.sender.trim());
  if (data.eventDate?.trim()) params.set("date", data.eventDate.trim());
  if (data.expiresAt?.trim()) params.set("exp", data.expiresAt.trim());
  if (data.venue?.trim()) params.set("venue", data.venue.trim());
  if (data.ticketCode?.trim()) params.set("code", data.ticketCode.trim());
  return `${origin.replace(/\/$/, "")}/greetings?${params.toString()}`;
}

export function GreetingCardVisual({
  data,
  compact = false,
}: {
  data: GreetingCardData;
  compact?: boolean;
}) {
  const style = OCCASION_STYLES[data.occasion] ?? OCCASION_STYLES["new-year"];
  const format: GreetingFormat = data.format ?? "gift-box";
  const [mountTime] = useState<number>(() => Date.now());
  const isExpired = Boolean(
    data.expiresAt &&
      /^\d{4}-\d{2}-\d{2}$/.test(data.expiresAt) &&
      mountTime > Date.parse(`${data.expiresAt}T23:59:59`)
  );
  const cardRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<LightningEngine | null>(null);
  const [sparkCount, setSparkCount] = useState(0);
  const [opened, setOpened] = useState(format === "ticket");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    engineRef.current = createLightningEngine(canvas);
    return () => {
      engineRef.current?.destroy();
      engineRef.current = null;
    };
  }, []);

  const triggerSparksAt = (x: number, y: number) => {
    setSparkCount((prev) => prev + 1);
    if (!opened) setOpened(true);
    if (prefersReducedMotion()) return;
    engineRef.current?.strike(x, y, {
      scale: 0.9,
      sparkCount: 42,
      branches: 3,
      flash: true,
    });
    engineRef.current?.emit(x, y, 26, 1.2);
  };

  const handleCardSpark = (event: MouseEvent<HTMLDivElement>) => {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    triggerSparksAt(event.clientX - rect.left, event.clientY - rect.top);
  };

  return (
    <div
      ref={cardRef}
      onClick={handleCardSpark}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          const rect = cardRef.current?.getBoundingClientRect();
          if (rect) {
            triggerSparksAt(rect.width / 2, rect.height / 2);
          } else {
            setOpened(true);
            setSparkCount((prev) => prev + 1);
          }
        }
      }}
      aria-label="Interactive holiday card, gift box, or storybook. Tap or click to open and trigger celebration sparks."
      className={cn(
        "relative cursor-pointer select-none overflow-hidden rounded-3xl border-2 bg-gradient-to-br shadow-2xl transition-transform active:scale-[0.99]",
        style.gradient,
        style.borderClass,
        compact ? "p-6" : "p-8 sm:p-12"
      )}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 h-full w-full"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 -left-16 h-56 w-56 rounded-full bg-white/5 blur-3xl"
      />

      {isExpired ? (
        <div className="relative z-10 flex min-h-[220px] flex-col items-center justify-center space-y-3 py-6 text-center">
          <span className="rounded-full border border-red-400/50 bg-red-950/60 px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider text-red-300">
            Invitation Expired
          </span>
          <h3 className="font-display text-2xl font-bold text-white">
            This digital pass expired on {data.expiresAt}
          </h3>
          <p className="max-w-md text-sm text-white/75">
            Contact {data.sender || "the sender"} if you need an updated invitation link.
          </p>
        </div>
      ) : !opened && format !== "ticket" ? (
        <div className="relative z-10 flex min-h-[260px] flex-col items-center justify-center space-y-5 py-6 text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl border-2 border-white/25 bg-white/10 shadow-[0_0_40px_rgba(255,255,255,0.2)]">
            {format === "gift-box" ? (
              <Gift className={cn("h-10 w-10", style.accentText)} aria-hidden="true" />
            ) : (
              <BookOpen className={cn("h-10 w-10", style.accentText)} aria-hidden="true" />
            )}
          </div>
          <div className="space-y-1.5">
            <p className={cn("font-mono text-xs uppercase tracking-[0.22em]", style.accentText)}>
              {style.badge} · {data.year || "2027"}
            </p>
            <h3 className="font-display text-2xl font-black text-white sm:text-3xl">
              {format === "gift-box"
                ? `A Special Gift for ${data.recipient || "You"}`
                : `A Wish Storybook for ${data.recipient || "You"}`}
            </h3>
            <p className="text-xs text-white/75">
              From <strong className="text-white">{data.sender || "Lucky"}</strong>
            </p>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/15 px-5 py-2 text-xs font-bold uppercase tracking-wider text-white shadow-lg">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            {format === "gift-box" ? "Tap to Unwrap & Spark" : "Tap to Open Book"}
          </span>
        </div>
      ) : (
        <div className="relative z-10 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider",
                style.accentText
              )}
            >
              {data.occasion === "invitation" ? (
                <Ticket className="h-3.5 w-3.5" aria-hidden="true" />
              ) : data.occasion === "valentine" ? (
                <Heart className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              ) : data.occasion === "birthday" ? (
                <Cake className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {style.badge}
            </span>
            <span className="font-mono text-[11px] font-bold tracking-[0.16em] text-white/75">
              {sparkCount > 0
                ? `✨ ${sparkCount}× Sparked`
                : data.year || "Tap to Spark ✨"}
            </span>
          </div>

        <div className="space-y-2">
          {data.recipient ? (
            <p className="text-sm font-medium text-white/80">
              To: <span className="font-semibold text-white">{data.recipient}</span>
            </p>
          ) : null}
          <h3
            className={cn(
              "font-display font-black tracking-tight text-white",
              compact ? "text-2xl sm:text-3xl" : "text-3xl sm:text-5xl"
            )}
          >
            {data.title || style.defaultTitle(data.year || "2027")}
          </h3>
        </div>

          {data.occasion === "hacking-prank" ? (
            <div className="rounded-xl border border-emerald-500/40 bg-black/75 p-3.5 font-mono text-[11px] leading-relaxed text-emerald-300">
              <p>&gt; CONNECTING TO {data.recipient?.toUpperCase() || "FRIEND"}_DEVICE ... [OK]</p>
              <p>&gt; SCANNING GOOD_VIBES_MODULE ... 100%</p>
              <p>&gt; PAYLOAD: HARMLESS_PRANK_MODE (SAFE)</p>
              <p className="text-emerald-400">&gt; STATUS: GOTCHA! 😄</p>
            </div>
          ) : null}

          <p
            className={cn(
              "leading-relaxed text-white/85",
              compact ? "text-sm" : "text-base sm:text-lg"
            )}
          >
            {data.message || style.defaultMessage(data.year || "2027")}
          </p>

          {data.photoUrls && data.photoUrls.length > 0 ? (
            <div
              className={cn(
                "grid gap-3",
                data.photoUrls.length === 1 ? "grid-cols-1" : "grid-cols-2"
              )}
            >
              {data.photoUrls.slice(0, 4).map((url, idx) => (
                <div
                  key={`${url}-${idx}`}
                  className="overflow-hidden rounded-2xl border border-white/20 bg-black/20"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={url}
                    alt={`Memory ${idx + 1}`}
                    loading="lazy"
                    className="aspect-[4/3] w-full object-cover"
                  />
                </div>
              ))}
            </div>
          ) : null}

          {data.secondPageMessage ? (
            <div className="rounded-2xl border border-white/15 bg-white/5 p-4 text-sm leading-relaxed text-white/90">
              <p className={cn("mb-1 font-mono text-[10px] uppercase tracking-widest", style.accentText)}>
                Chapter II · Special Note
              </p>
              <p>{data.secondPageMessage}</p>
            </div>
          ) : null}

          {data.voiceUrl ? (
            <div
              onClick={(e) => e.stopPropagation()}
              className="space-y-2 rounded-2xl border border-white/25 bg-black/30 p-3.5"
            >
              <div className="flex items-center gap-2 text-xs font-semibold text-white">
                <Volume2 className={cn("h-4 w-4", style.accentText)} aria-hidden="true" />
                Personal Voice Message from {data.sender || "Sender"}
              </div>
              <audio controls src={data.voiceUrl} className="h-9 w-full" />
            </div>
          ) : null}

          {data.eventDate || data.venue || data.ticketCode || data.expiresAt ? (
            <div className="grid gap-3 rounded-2xl border border-dashed border-white/25 bg-black/25 p-4 text-xs sm:grid-cols-2 lg:grid-cols-4">
              {data.eventDate ? (
                <div>
                  <p className="font-mono uppercase tracking-wider text-white/60">
                    Date / Time
                  </p>
                  <p className="mt-0.5 font-semibold text-white">{data.eventDate}</p>
                </div>
              ) : null}
              {data.venue ? (
                <div>
                  <p className="font-mono uppercase tracking-wider text-white/60">
                    Venue
                  </p>
                  <p className="mt-0.5 font-semibold text-white">{data.venue}</p>
                </div>
              ) : null}
              {data.ticketCode ? (
                <div>
                  <p className="font-mono uppercase tracking-wider text-white/60">
                    Pass Code
                  </p>
                  <p className={cn("mt-0.5 font-mono font-bold", style.accentText)}>
                    {data.ticketCode}
                  </p>
                </div>
              ) : null}
              {data.expiresAt ? (
                <div>
                  <p className="font-mono uppercase tracking-wider text-white/60">
                    Valid Until
                  </p>
                  <p className="mt-0.5 font-mono font-semibold text-amber-200">
                    {data.expiresAt}
                  </p>
                </div>
              ) : null}
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4 text-xs text-white/75">
            <span>
              Warm regards,{" "}
              <strong className="text-white">{data.sender || "Portfolio Owner"}</strong>
            </span>
            <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-white/70">
              {data.logoUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={data.logoUrl}
                  alt={data.brandName || "Brand Logo"}
                  className="h-5 w-5 rounded-full border border-white/30 object-cover"
                />
              ) : null}
              {data.brandName ||
                (format === "storybook"
                  ? "Storybook Edition · Tap for Sparks"
                  : format === "gift-box"
                    ? "Unwrapped Gift · Tap for Sparks"
                    : "Digital Greeting & Pass")}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Public "Send This to a Friend" viral forwarder shown beneath any shared greeting card.
 */
export function SendToFriendBar({
  defaultOccasion,
  defaultFormat,
  defaultYear,
}: {
  defaultOccasion: GreetingOccasion;
  defaultFormat: GreetingFormat;
  defaultYear: string;
}) {
  const [open, setOpen] = useState(false);
  const [friendName, setFriendName] = useState("");
  const [yourName, setYourName] = useState("");
  const [occasion, setOccasion] = useState<GreetingOccasion>(defaultOccasion);
  const [format, setFormat] = useState<GreetingFormat>(defaultFormat);
  const [voiceUrl, setVoiceUrl] = useState("");
  const [copied, setCopied] = useState(false);

  const origin =
    typeof window !== "undefined"
      ? window.location.origin
      : "https://lucky-personal-portfolio.netlify.app";

  const style = OCCASION_STYLES[occasion];
  const friendUrl = buildGreetingShareUrl(origin, {
    occasion,
    format,
    year: defaultYear,
    recipient: friendName.trim() || "My Friend",
    title: style.defaultTitle(defaultYear),
    message: style.defaultMessage(defaultYear),
    voiceUrl: voiceUrl || undefined,
    sender: yourName.trim() || "A Friend",
  });
  const waText = `${style.defaultTitle(defaultYear)} — Tap to open your interactive ${format === "gift-box" ? "gift box" : format === "storybook" ? "wish storybook" : "card"}: ${friendUrl}`;

  if (!open) {
    return (
      <div className="flex justify-center">
        <Button type="button" onClick={() => setOpen(true)}>
          <Send className="h-4 w-4" aria-hidden="true" />
          Send This to a Friend
        </Button>
      </div>
    );
  }

  return (
    <Card className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-base font-bold text-ink">
          Send an Interactive Wish to a Friend
        </h2>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="text-xs font-medium text-muted hover:text-ink"
        >
          Close
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <AdminField id="fwd-to" label="Friend's Name">
          <AdminInput
            id="fwd-to"
            value={friendName}
            onChange={(e) => setFriendName(e.target.value)}
            placeholder="e.g. Sarah"
          />
        </AdminField>
        <AdminField id="fwd-from" label="Your Name">
          <AdminInput
            id="fwd-from"
            value={yourName}
            onChange={(e) => setYourName(e.target.value)}
            placeholder="Your name"
          />
        </AdminField>
        <AdminField id="fwd-occ" label="Occasion">
          <AdminSelect
            id="fwd-occ"
            value={occasion}
            onChange={(e) => setOccasion(e.target.value as GreetingOccasion)}
          >
            {Object.entries(OCCASION_STYLES).map(([k, v]) => (
              <option key={k} value={k}>
                {v.label}
              </option>
            ))}
          </AdminSelect>
        </AdminField>
        <AdminField id="fwd-fmt" label="Interactive Format">
          <AdminSelect
            id="fwd-fmt"
            value={format}
            onChange={(e) => setFormat(e.target.value as GreetingFormat)}
          >
            {Object.entries(GREETING_FORMAT_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </AdminSelect>
        </AdminField>
      </div>

      <VoiceNoteRecorder value={voiceUrl} onChange={setVoiceUrl} compact />

      <div className="flex flex-wrap gap-2.5">
        <a
          href={`https://wa.me/?text=${encodeURIComponent(waText)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-accent px-3.5 text-xs font-semibold text-white transition-opacity hover:opacity-90"
        >
          <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
          Send to Friend on WhatsApp
        </a>
        <Button
          type="button"
          size="sm"
          variant="secondary"
          onClick={async () => {
            if (typeof navigator !== "undefined" && navigator.clipboard) {
              await navigator.clipboard.writeText(friendUrl);
              setCopied(true);
              window.setTimeout(() => setCopied(false), 2000);
            }
          }}
        >
          {copied ? "Link Copied" : "Copy Friend Link"}
        </Button>
      </div>
    </Card>
  );
}

function ConnectedIssuePassButton({
  disabled,
  label,
  onBuildPayload,
  onSuccess,
  onError,
}: {
  disabled: boolean;
  label: string;
  onBuildPayload: () => {
    occasion: string;
    format: string;
    year: string;
    recipient: string;
    requiredUsername?: string;
    title: string;
    message: string;
    secondPageMessage?: string;
    photoUrls: string[];
    voiceUrl?: string;
    brandName?: string;
    logoUrl?: string;
    sender: string;
    eventDate?: string;
    venue?: string;
    expiresAt?: string;
    maxUses: number;
    quantity: number;
    hostPin?: string;
  };
  onSuccess: (res: { batchCode: string; codes: string[] }) => void;
  onError: (msg: string) => void;
}) {
  const createTrackedPass = useMutation(api.invitations.createInvitation);
  const [issuing, setIssuing] = useState(false);

  return (
    <Button
      type="button"
      size="sm"
      disabled={disabled || issuing}
      onClick={async () => {
        setIssuing(true);
        try {
          const res = await createTrackedPass(onBuildPayload());
          onSuccess({ batchCode: res.batchCode, codes: res.codes });
        } catch (err) {
          onError(
            err instanceof Error
              ? err.message
              : "Sign in as owner to create tracked passes."
          );
        } finally {
          setIssuing(false);
        }
      }}
    >
      <Ticket className="h-3.5 w-3.5" aria-hidden="true" />
      {issuing ? "Issuing..." : label}
    </Button>
  );
}

/**
 * Owner CMS builder for editable Holiday Greeting Cards & Event Tickets
 * (Merry Christmas, Happy New Year 2027+, Eid, Easter, and VIP Invitations).
 */
export function GreetingCardStudio() {
  const { isConvexConfigured } = useBackendStatus();

  const [occasion, setOccasion] = useState<GreetingOccasion>("new-year");
  const [format, setFormat] = useState<GreetingFormat>("gift-box");
  const [year, setYear] = useState("2027");
  const [recipient, setRecipient] = useState("Dear Friend");
  const [title, setTitle] = useState("Happy New Year 2027!");
  const [message, setMessage] = useState(
    OCCASION_STYLES["new-year"].defaultMessage("2027")
  );
  const [sender, setSender] = useState("Lucky");
  const [secondPageMessage, setSecondPageMessage] = useState("");
  const [photoUrlsInput, setPhotoUrlsInput] = useState("");
  const [voiceUrl, setVoiceUrl] = useState("");
  const [brandName, setBrandName] = useState("Lucky Studio");
  const [logoUrl, setLogoUrl] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [venue, setVenue] = useState("");
  const [ticketCode, setTicketCode] = useState("PASS-2027");
  const [requiredUsername, setRequiredUsername] = useState("");
  const [maxUses, setMaxUses] = useState("1");
  const [batchQuantity, setBatchQuantity] = useState("1");
  const [hostPin, setHostPin] = useState("");
  const [showQr, setShowQr] = useState(false);
  const [issuedBatch, setIssuedBatch] = useState<{
    batchCode: string;
    codes: string[];
    hostPin?: string;
  } | null>(null);
  const [issueError, setIssueError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const parsedPhotos = photoUrlsInput
    .split(/[\n,]/)
    .map((u) => u.trim())
    .filter((u) => /^https?:\/\//i.test(u))
    .slice(0, 4);

  const cardData: GreetingCardData = {
    occasion,
    format,
    year,
    recipient,
    title,
    message,
    secondPageMessage,
    photoUrls: parsedPhotos,
    voiceUrl: voiceUrl || undefined,
    brandName,
    logoUrl: /^https?:\/\//i.test(logoUrl.trim()) ? logoUrl.trim() : undefined,
    sender,
    eventDate,
    expiresAt,
    venue,
    ticketCode,
  };

  const origin =
    typeof window !== "undefined"
      ? window.location.origin
      : "https://lucky-personal-portfolio.netlify.app";
  const shareUrl = buildGreetingShareUrl(origin, cardData);
  const shareText = `${title}\n\n${message}\n\nOpen your digital card / pass: ${shareUrl}`;

  const handleOccasionChange = (next: GreetingOccasion) => {
    setOccasion(next);
    setTitle(OCCASION_STYLES[next].defaultTitle(year || "2027"));
    setMessage(OCCASION_STYLES[next].defaultMessage(year || "2027"));
  };

  const handleYearChange = (nextYear: string) => {
    setYear(nextYear);
    if (occasion === "new-year") {
      setTitle(OCCASION_STYLES["new-year"].defaultTitle(nextYear || "2027"));
      setMessage(OCCASION_STYLES["new-year"].defaultMessage(nextYear || "2027"));
    }
  };

  return (
    <Card className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <Gift className="mt-0.5 h-5 w-5 text-accent" aria-hidden="true" />
          <div>
            <h3 className="font-display text-lg font-semibold text-ink">
              Holiday Greeting Cards, New Year (2027+) &amp; Invitation Tickets
            </h3>
            <p className="text-xs text-muted">
              Create editable Merry Christmas, Happy New Year (any future year),
              Eid, Easter, or Event Invitation tickets and send them via
              WhatsApp, Email, or direct link.
            </p>
          </div>
        </div>
        <Badge variant="accent">Shareable Link</Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <AdminField id="greet-occasion" label="Occasion / Wish">
              <AdminSelect
                id="greet-occasion"
                value={occasion}
                onChange={(e) =>
                  handleOccasionChange(e.target.value as GreetingOccasion)
                }
              >
                {Object.entries(OCCASION_STYLES).map(([key, cfg]) => (
                  <option key={key} value={key}>
                    {cfg.label}
                  </option>
                ))}
              </AdminSelect>
            </AdminField>

            <AdminField id="greet-format" label="Interactive Format">
              <AdminSelect
                id="greet-format"
                value={format}
                onChange={(e) => setFormat(e.target.value as GreetingFormat)}
              >
                {Object.entries(GREETING_FORMAT_LABELS).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </AdminSelect>
            </AdminField>

            <AdminField id="greet-year" label="Year (2027, 2028...)">
              <AdminInput
                id="greet-year"
                value={year}
                onChange={(e) => handleYearChange(e.target.value)}
                placeholder="2027"
              />
            </AdminField>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <AdminField id="greet-to" label="Recipient Name">
              <AdminInput
                id="greet-to"
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                placeholder="e.g. Dear Friend"
              />
            </AdminField>
            <AdminField id="greet-from" label="Your Name (Sender)">
              <AdminInput
                id="greet-from"
                value={sender}
                onChange={(e) => setSender(e.target.value)}
                placeholder="Your name"
              />
            </AdminField>
          </div>

          <AdminField id="greet-title" label="Card / Ticket Headline">
            <AdminInput
              id="greet-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </AdminField>

          <AdminField id="greet-msg" label="Personal Greeting / Invitation Message">
            <AdminTextarea
              id="greet-msg"
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </AdminField>

          <AdminField
            id="greet-msg2"
            label="Storybook Page 2 Note (Optional)"
            hint="Shown as Chapter II when opened."
          >
            <AdminInput
              id="greet-msg2"
              value={secondPageMessage}
              onChange={(e) => setSecondPageMessage(e.target.value)}
              placeholder="Add an extra memory or special note..."
            />
          </AdminField>

          <AdminField
            id="greet-photos"
            label="Memory Photo URLs (Optional — up to 4, comma or newline separated)"
            hint="Paste image URLs from your Media Library for Mother's Day, Father's Day, or Besties cards."
          >
            <AdminTextarea
              id="greet-photos"
              rows={2}
              value={photoUrlsInput}
              onChange={(e) => setPhotoUrlsInput(e.target.value)}
              placeholder="https://... (one URL per line)"
            />
          </AdminField>

          <div className="grid gap-3 sm:grid-cols-2">
            <AdminField id="greet-brand" label="Your Branding Name">
              <AdminInput
                id="greet-brand"
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                placeholder="e.g. Vektolux / Lucky Studio"
              />
            </AdminField>
            <AdminField id="greet-logo" label="Branding Logo URL (Optional)">
              <AdminInput
                id="greet-logo"
                type="url"
                value={logoUrl}
                onChange={(e) => setLogoUrl(e.target.value)}
                placeholder="https://.../logo.png"
              />
            </AdminField>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <AdminField id="greet-date" label="Event Date">
              <AdminInput
                id="greet-date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                placeholder="Jan 1, 2027"
              />
            </AdminField>
            <AdminField id="greet-exp" label="Expiry Date">
              <AdminInput
                id="greet-exp"
                type="date"
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
              />
            </AdminField>
            <AdminField id="greet-venue" label="Venue">
              <AdminInput
                id="greet-venue"
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                placeholder="Freetown / Online"
              />
            </AdminField>
            <AdminField id="greet-code" label="Ticket Code">
              <AdminInput
                id="greet-code"
                value={ticketCode}
                onChange={(e) => setTicketCode(e.target.value)}
                placeholder="VIP-2027"
              />
            </AdminField>
          </div>

          <VoiceNoteRecorder value={voiceUrl} onChange={setVoiceUrl} />

          <div className="space-y-3 rounded-xl border border-line bg-surface/60 p-3.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-ink">
              <Lock className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              Tracked Pass, Username Lock, Usage Limit &amp; Host Batch
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <AdminField id="greet-lock-user" label="Username Lock (Optional)">
                <AdminInput
                  id="greet-lock-user"
                  value={requiredUsername}
                  onChange={(e) => setRequiredUsername(e.target.value)}
                  placeholder="e.g. sarah_k"
                />
              </AdminField>
              <AdminField id="greet-max-uses" label="Usage Limit">
                <AdminSelect
                  id="greet-max-uses"
                  value={maxUses}
                  onChange={(e) => setMaxUses(e.target.value)}
                >
                  <option value="1">One-Time Use (1)</option>
                  <option value="2">Two-Time Use (2)</option>
                  <option value="5">Five Uses (5)</option>
                  <option value="0">Unlimited</option>
                </AdminSelect>
              </AdminField>
              <AdminField id="greet-qty" label="Batch Tickets (1-25)">
                <AdminInput
                  id="greet-qty"
                  type="number"
                  min={1}
                  max={25}
                  value={batchQuantity}
                  onChange={(e) => setBatchQuantity(e.target.value)}
                />
              </AdminField>
              <AdminField id="greet-host-pin" label="Party Host PIN">
                <AdminInput
                  id="greet-host-pin"
                  value={hostPin}
                  onChange={(e) => setHostPin(e.target.value)}
                  placeholder="e.g. 2027"
                />
              </AdminField>
            </div>
            {issueError ? (
              <p className="text-xs font-medium text-red-600">{issueError}</p>
            ) : null}
            <div className="flex flex-wrap gap-2">
              {isConvexConfigured ? (
                <ConnectedIssuePassButton
                  disabled={false}
                  label={`Issue ${Number(batchQuantity) > 1 ? `${batchQuantity} Tracked Tickets` : "Tracked Pass"}`}
                  onBuildPayload={() => ({
                    occasion,
                    format,
                    year: year || "2027",
                    recipient: recipient || "Guest",
                    requiredUsername: requiredUsername || undefined,
                    title:
                      title ||
                      OCCASION_STYLES[occasion].defaultTitle(year || "2027"),
                    message:
                      message ||
                      OCCASION_STYLES[occasion].defaultMessage(year || "2027"),
                    secondPageMessage: secondPageMessage || undefined,
                    photoUrls: parsedPhotos,
                    voiceUrl: voiceUrl || undefined,
                    brandName: brandName || undefined,
                    logoUrl: /^https?:\/\//i.test(logoUrl.trim())
                      ? logoUrl.trim()
                      : undefined,
                    sender: sender || "Lucky",
                    eventDate: eventDate || undefined,
                    venue: venue || undefined,
                    expiresAt: expiresAt || undefined,
                    maxUses: Number(maxUses) || 0,
                    quantity: Number(batchQuantity) || 1,
                    hostPin: hostPin || undefined,
                  })}
                  onSuccess={(res) => {
                    setIssueError(null);
                    setIssuedBatch({
                      batchCode: res.batchCode,
                      codes: res.codes,
                      hostPin: hostPin || undefined,
                    });
                  }}
                  onError={(msg) => setIssueError(msg)}
                />
              ) : null}
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() => setShowQr((prev) => !prev)}
              >
                <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
                {showQr ? "Hide QR Code" : "Show QR Code"}
              </Button>
            </div>

            {issuedBatch ? (
              <div className="space-y-2 rounded-lg border border-accent/30 bg-canvas p-3 text-xs">
                <p className="font-semibold text-accent">
                  Issued Batch {issuedBatch.batchCode} ({issuedBatch.codes.length} ticket(s))
                </p>
                {issuedBatch.hostPin ? (
                  <p className="text-muted">
                    Party Host Scanner URL:{" "}
                    <code className="font-mono text-ink">
                      {origin}/greetings?host={issuedBatch.batchCode}
                    </code>{" "}
                    (PIN: <code className="font-mono text-ink">{issuedBatch.hostPin}</code>)
                  </p>
                ) : null}
                <div className="max-h-28 space-y-1 overflow-y-auto font-mono text-[11px]">
                  {issuedBatch.codes.map((c) => (
                    <div key={c} className="truncate text-ink">
                      {origin}/greetings?pass={c}
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          <div className="flex flex-wrap gap-2.5 pt-1">
            <Button
              type="button"
              size="sm"
              onClick={async () => {
                if (typeof navigator !== "undefined" && navigator.clipboard) {
                  await navigator.clipboard.writeText(shareUrl);
                  setCopied(true);
                  window.setTimeout(() => setCopied(false), 2000);
                }
              }}
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  Link Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  Copy Invitation Link
                </>
              )}
            </Button>

            <a
              href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-canvas px-3 text-xs font-semibold text-ink transition-colors hover:bg-surface"
            >
              <MessageCircle className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              Send on WhatsApp
            </a>

            <a
              href={`mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(shareText)}`}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-canvas px-3 text-xs font-semibold text-ink transition-colors hover:bg-surface"
            >
              <Mail className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              Send via Email
            </a>
          </div>
        </div>

        <div className="space-y-4 lg:col-span-6">
          <GreetingCardVisual key={format} data={cardData} compact />
          {showQr ? (
            <div className="flex items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-4">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-ink">
                  Scannable QR Code
                </p>
                <p className="text-[11px] text-muted">
                  Scan with any phone camera to open this{" "}
                  {issuedBatch ? `tracked pass (${issuedBatch.codes[0]})` : "greeting card"} directly.
                </p>
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&margin=6&data=${encodeURIComponent(
                  issuedBatch
                    ? `${origin}/greetings?pass=${issuedBatch.codes[0]}`
                    : shareUrl
                )}`}
                alt="Greeting card QR code"
                className="h-24 w-24 rounded-xl border border-line bg-white p-1"
              />
            </div>
          ) : null}
        </div>
      </div>
    </Card>
  );
}
