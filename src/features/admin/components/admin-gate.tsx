"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SignIn, SignOutButton, useAuth, useUser } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { Palette, ShieldAlert, Terminal } from "lucide-react";
import { api } from "../../../../convex/_generated/api";
import { useBackendStatus } from "@/components/providers/app-providers";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { AdminDashboardShell } from "@/features/admin/components/admin-dashboard-shell";

function SignedInAdminCheck() {
  const currentAdmin = useQuery(api.admins.getCurrentAdmin);
  const { user } = useUser();
  const userEmail = user?.primaryEmailAddress?.emailAddress ?? "YOUR_EMAIL";

  if (currentAdmin === undefined) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface p-4">
        <Card className="max-w-md text-center">
          <p className="text-sm text-muted">
            Verifying server-side Convex administrator permissions...
          </p>
        </Card>
      </div>
    );
  }

  if (currentAdmin === null) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface p-4">
        <Card className="max-w-md space-y-4">
          <div className="flex items-center gap-2 text-red-600">
            <ShieldAlert className="h-5 w-5" aria-hidden="true" />
            <h1 className="font-display text-lg font-bold">Access Denied</h1>
          </div>
          <p className="text-sm leading-relaxed text-muted">
            Your signed-in account is not on the active Convex administrator
            allowlist. Public self-registration is disabled.
          </p>
          {user?.id ? (
            <div className="space-y-1.5 rounded-xl border border-line bg-surface p-3 text-xs text-muted">
              <p>
                Signed in as{" "}
                <span className="font-medium text-ink">{userEmail}</span>
              </p>
              <p>
                Your Clerk Subject ID:{" "}
                <code className="font-mono text-ink">{user.id}</code>
              </p>
              <p className="pt-1">
                If you are the portfolio owner, run once in your project folder:
              </p>
              <code className="block overflow-x-auto rounded bg-canvas p-2 font-mono text-[11px] text-ink">
                {`npx convex run admins:bootstrapOwner "{\\"authSubject\\":\\"${user.id}\\",\\"email\\":\\"${userEmail}\\"}"`}
              </code>
            </div>
          ) : null}
          <div className="flex items-center gap-3">
            <SignOutButton>
              <Button variant="secondary" size="sm">
                Sign Out
              </Button>
            </SignOutButton>
            <Link
              href="/"
              className="text-sm font-medium text-accent hover:underline"
            >
              Return to Portfolio
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <AdminDashboardShell
      adminEmail={currentAdmin.email}
      adminRole={currentAdmin.role}
    />
  );
}

function ConnectedAdminAuthGate() {
  const { isLoaded, isSignedIn } = useAuth();
  const pathname = usePathname() || "/admin/studio";

  if (!isLoaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface p-4">
        <Card className="max-w-md text-center">
          <p className="text-sm text-muted">Loading authentication...</p>
        </Card>
      </div>
    );
  }

  if (!isSignedIn) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface p-4">
        <div className="space-y-4 text-center">
          <h1 className="font-display text-2xl font-bold text-ink">
            Owner CMS Sign In
          </h1>
          <p className="text-sm text-muted">
            Sign in with your authorized Clerk owner account.
          </p>
          <div className="flex justify-center">
            <SignIn
              routing="hash"
              fallbackRedirectUrl={pathname}
              forceRedirectUrl={pathname}
            />
          </div>
        </div>
      </div>
    );
  }

  return <SignedInAdminCheck />;
}

/**
 * Enforces real Clerk + Convex authentication before mounting the live CMS.
 * Strictly when neither backend key is configured yet, allows a read-only local
 * UI preview so the owner can inspect the dashboard and Themes & Templates studio.
 */
export function AdminGate() {
  const { isConvexConfigured, isClerkConfigured } = useBackendStatus();
  const [localPreviewOpen, setLocalPreviewOpen] = useState(false);

  if (!isConvexConfigured || !isClerkConfigured) {
    if (localPreviewOpen) {
      return (
        <AdminDashboardShell
          adminEmail="Local Setup Preview (Not Authenticated)"
          adminRole="owner"
          isPreviewMode={true}
          onExitPreview={() => setLocalPreviewOpen(false)}
        />
      );
    }

    return (
      <div className="flex min-h-screen items-center bg-surface py-16">
        <Container className="max-w-2xl">
          <Card className="space-y-5">
            <div className="flex items-center gap-2 text-accent">
              <Terminal className="h-5 w-5" aria-hidden="true" />
              <p className="text-xs font-semibold uppercase tracking-wider">
                Owner CMS · Backend Setup Required
              </p>
            </div>
            <h1 className="font-display text-2xl font-bold text-ink">
              Connect Convex &amp; Clerk to Activate the Private CMS
            </h1>
            <p className="text-sm leading-relaxed text-muted">
              All 12 CMS modules (including Overview, Themes &amp; Templates,
              Profile, Homepage Editor, Projects, Photography &amp; Albums,
              Media Library, Disciplines &amp; Tech, Learning Hub, Contact Inbox,
              Site Settings, and Audit Trail) are ready. To enforce real
              authentication and persist changes, configure your private keys in{" "}
              <code className="rounded bg-surface px-1.5 py-0.5 font-mono text-xs text-ink">
                .env.local
              </code>
              :
            </p>
            <ul className="list-disc space-y-1.5 pl-5 text-xs text-muted">
              <li>
                Run <code className="font-mono text-ink">npx convex dev</code> to
                set <code className="font-mono text-ink">CONVEX_DEPLOYMENT</code>{" "}
                and{" "}
                <code className="font-mono text-ink">NEXT_PUBLIC_CONVEX_URL</code>.
              </li>
              <li>
                Add your Clerk keys:{" "}
                <code className="font-mono text-ink">
                  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
                </code>
                , <code className="font-mono text-ink">CLERK_SECRET_KEY</code>, and{" "}
                <code className="font-mono text-ink">CLERK_JWT_ISSUER_DOMAIN</code>.
              </li>
              <li>
                Optionally set{" "}
                <code className="font-mono text-ink">ADMIN_PRIVATE_ROUTE</code>{" "}
                to customize this dashboard URL segment.
              </li>
              <li>
                Bootstrap your owner record once with{" "}
                <code className="font-mono text-ink">
                  npx convex run admins:bootstrapOwner
                </code>
                .
              </li>
            </ul>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button type="button" onClick={() => setLocalPreviewOpen(true)}>
                <Palette className="h-4 w-4" aria-hidden="true" />
                Preview CMS &amp; Themes UI
              </Button>
              <Link
                href="/"
                className="inline-flex text-sm font-medium text-accent hover:underline"
              >
                ← Return to public portfolio
              </Link>
            </div>
          </Card>
        </Container>
      </div>
    );
  }

  return <ConnectedAdminAuthGate />;
}
