"use client";

import { useState, type FormEvent } from "react";
import { useMutation, useQuery } from "convex/react";
import { CheckCircle2, Lock, QrCode, ShieldCheck, Ticket } from "lucide-react";
import { api } from "../../../convex/_generated/api";
import { useBackendStatus } from "@/components/providers/app-providers";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  AdminField,
  AdminInput,
  StatusBanner,
} from "@/features/admin/components/admin-form-fields";
import {
  GreetingCardVisual,
  SendToFriendBar,
  type GreetingCardData,
  type GreetingFormat,
  type GreetingOccasion,
} from "@/components/shared/greeting-card-studio";

export function getQrCodeImageUrl(targetUrl: string): string {
  return `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=8&data=${encodeURIComponent(
    targetUrl
  )}`;
}

function ConnectedTrackedPass({ code }: { code: string }) {
  const status = useQuery(api.invitations.getInvitationStatus, { code });
  const claimPass = useMutation(api.invitations.claimInvitation);

  const [username, setUsername] = useState("");
  const [claiming, setClaiming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [unlocked, setUnlocked] = useState<
    (GreetingCardData & { usedCount: number; maxUses: number }) | null
  >(null);

  if (unlocked) {
    const shareUrl =
      typeof window !== "undefined"
        ? window.location.href
        : `https://lucky-personal-portfolio.netlify.app/greetings?pass=${code}`;
    return (
      <div className="space-y-6">
        <GreetingCardVisual data={unlocked} />
        <Card className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="space-y-1">
            <Badge variant="accent">Verified Digital Pass · {code}</Badge>
            <p className="text-sm font-semibold text-ink">
              Recipient: {unlocked.recipient}
            </p>
            <p className="text-xs text-muted">
              Usage recorded: {unlocked.usedCount}
              {unlocked.maxUses > 0 ? ` / ${unlocked.maxUses} max uses` : " (unlimited)"}
              {unlocked.expiresAt ? ` · Valid until ${unlocked.expiresAt}` : ""}
            </p>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={getQrCodeImageUrl(shareUrl)}
            alt={`QR code for pass ${code}`}
            className="h-28 w-28 rounded-xl border border-line bg-white p-1.5"
          />
        </Card>
        <SendToFriendBar
          defaultOccasion={unlocked.occasion}
          defaultFormat={unlocked.format ?? "gift-box"}
          defaultYear={unlocked.year}
        />
      </div>
    );
  }

  if (status === undefined) {
    return (
      <Card className="text-center">
        <p className="text-sm text-muted">Verifying digital pass {code}...</p>
      </Card>
    );
  }

  if (!status.exists) {
    return (
      <Card className="space-y-2 text-center">
        <h2 className="font-display text-xl font-bold text-ink">Pass Not Found</h2>
        <p className="text-sm text-muted">
          No invitation pass matches code <code className="font-mono">{code}</code>.
        </p>
      </Card>
    );
  }

  if (status.expired || status.exhausted) {
    return (
      <Card className="space-y-3 text-center">
        <Badge variant="neutral">
          {status.expired ? "Pass Expired / Revoked" : "Usage Limit Reached"}
        </Badge>
        <h2 className="font-display text-xl font-bold text-ink">
          {status.expired
            ? "This invitation pass is no longer active."
            : `This pass has reached its ${status.maxUses}-time usage limit.`}
        </h2>
        <p className="text-sm text-muted">
          Issued for <strong>{status.recipient}</strong> by {status.sender}.
        </p>
      </Card>
    );
  }

  const handleUnlock = async (event: FormEvent) => {
    event.preventDefault();
    setClaiming(true);
    setError(null);
    try {
      const res = await claimPass({
        code,
        username: status.requiresUsername ? username : undefined,
      });
      setUnlocked({
        occasion: res.occasion as GreetingOccasion,
        format: res.format as GreetingFormat,
        year: res.year,
        recipient: res.recipient,
        title: res.title,
        message: res.message,
        secondPageMessage: res.secondPageMessage,
        photoUrls: res.photoUrls,
        voiceUrl: res.voiceUrl,
        brandName: res.brandName,
        logoUrl: res.logoUrl,
        sender: res.sender,
        eventDate: res.eventDate,
        venue: res.venue,
        expiresAt: res.expiresAt,
        ticketCode: res.ticketCode,
        usedCount: res.usedCount,
        maxUses: res.maxUses,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not unlock pass.");
    } finally {
      setClaiming(false);
    }
  };

  return (
    <Card className="mx-auto max-w-md space-y-5">
      <div className="space-y-1.5 text-center">
        <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-accent-soft text-accent">
          {status.requiresUsername ? (
            <Lock className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Ticket className="h-5 w-5" aria-hidden="true" />
          )}
        </span>
        <h1 className="font-display text-2xl font-bold text-ink">
          Unlock Your Digital Invitation
        </h1>
        <p className="text-xs text-muted">
          From <strong>{status.sender}</strong> for <strong>{status.recipient}</strong>
          {status.maxUses > 0
            ? ` · ${status.maxUses - status.usedCount} of ${status.maxUses} use(s) left`
            : ""}
        </p>
      </div>

      {error ? <StatusBanner tone="error" message={error} /> : null}

      <form onSubmit={handleUnlock} className="space-y-4">
        {status.requiresUsername ? (
          <AdminField
            id="unlock-username"
            label="Recipient Username Required"
            hint="Enter the username assigned by the sender to claim this pass."
          >
            <AdminInput
              id="unlock-username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter username..."
              required
            />
          </AdminField>
        ) : null}

        <Button type="submit" className="w-full" disabled={claiming}>
          {claiming ? "Unlocking..." : "Open & Claim Pass"}
        </Button>
      </form>
    </Card>
  );
}

function ConnectedHostScanner({ batchCode }: { batchCode: string }) {
  const [pinInput, setPinInput] = useState("");
  const [submittedPin, setSubmittedPin] = useState("");
  const [scanCode, setScanCode] = useState("");
  const [scanResult, setScanResult] = useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);

  const batch = useQuery(
    api.invitations.verifyHostBatch,
    submittedPin ? { batchCode, hostPin: submittedPin } : "skip"
  );
  const claimPass = useMutation(api.invitations.claimInvitation);

  if (!submittedPin || !batch || !batch.authorized) {
    return (
      <Card className="mx-auto max-w-md space-y-4">
        <div className="flex items-center gap-2 text-accent">
          <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          <h1 className="font-display text-xl font-bold text-ink">
            Event Host Check-In ({batchCode})
          </h1>
        </div>
        <p className="text-xs text-muted">
          Enter the Host PIN provided by the portfolio owner to view invited guests
          and scan/verify tickets.
        </p>
        {batch && !batch.authorized ? (
          <StatusBanner tone="error" message={batch.error} />
        ) : null}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSubmittedPin(pinInput.trim());
          }}
          className="space-y-3"
        >
          <AdminField id="host-pin-input" label="Host PIN">
            <AdminInput
              id="host-pin-input"
              type="password"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="Enter PIN..."
              required
            />
          </AdminField>
          <Button type="submit" className="w-full">
            Unlock Host Console
          </Button>
        </form>
      </Card>
    );
  }

  const handleCheckIn = async (event: FormEvent) => {
    event.preventDefault();
    setScanResult(null);
    const cleaned = scanCode.trim().toUpperCase().replace(/^.*PASS=/i, "");
    try {
      const res = await claimPass({ code: cleaned });
      setScanResult({
        tone: "success",
        message: `CHECKED IN: ${res.recipient} (${cleaned}) — Use ${res.usedCount}${
          res.maxUses > 0 ? ` / ${res.maxUses}` : ""
        }`,
      });
      setScanCode("");
    } catch (err) {
      setScanResult({
        tone: "error",
        message: err instanceof Error ? err.message : "Ticket verification failed.",
      });
    }
  };

  return (
    <div className="space-y-6">
      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <Badge variant="accent">Event Host Scanner · {batch.batchCode}</Badge>
            <h1 className="mt-1 font-display text-2xl font-bold text-ink">
              {batch.eventTitle}
            </h1>
          </div>
          <span className="text-xs text-muted">
            {batch.tickets.length} ticket(s) issued
          </span>
        </div>

        {scanResult ? (
          <StatusBanner tone={scanResult.tone} message={scanResult.message} />
        ) : null}

        <form onSubmit={handleCheckIn} className="flex flex-wrap gap-2">
          <AdminInput
            aria-label="Scan or paste ticket code"
            value={scanCode}
            onChange={(e) => setScanCode(e.target.value)}
            placeholder="Scan QR or enter PASS-XXXXXXXX"
            className="min-w-[220px] flex-1 font-mono"
            required
          />
          <Button type="submit">
            <QrCode className="h-4 w-4" aria-hidden="true" />
            Verify &amp; Check In
          </Button>
        </form>
      </Card>

      <Card className="divide-y divide-line">
        {batch.tickets.map((t) => (
          <div
            key={t.code}
            className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
          >
            <div>
              <p className="font-semibold text-ink">{t.recipient}</p>
              <p className="font-mono text-xs text-muted">
                {t.code}
                {t.requiredUsername ? ` · User: ${t.requiredUsername}` : ""}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={t.usedCount > 0 ? "accent" : "outline"}>
                <CheckCircle2 className="mr-1 h-3 w-3" aria-hidden="true" />
                {t.usedCount}
                {t.maxUses > 0 ? `/${t.maxUses}` : ""} used
              </Badge>
              {t.expired ? <Badge variant="neutral">Expired</Badge> : null}
            </div>
          </div>
        ))}
      </Card>
    </div>
  );
}

export function TrackedPassViewer({
  passCode,
  hostBatch,
}: {
  passCode?: string;
  hostBatch?: string;
}) {
  const { isConvexConfigured } = useBackendStatus();
  if (!isConvexConfigured) {
    return (
      <Card className="text-center">
        <p className="text-sm text-muted">
          Convex backend is required to verify tracked passes.
        </p>
      </Card>
    );
  }
  if (hostBatch) return <ConnectedHostScanner batchCode={hostBatch} />;
  if (passCode) return <ConnectedTrackedPass code={passCode} />;
  return null;
}
