import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";

export const metadata: Metadata = {
  title: "Owner CMS",
  robots: {
    index: false,
    follow: false,
  },
};

async function AdminIndexContent() {
  await connection();
  const customSegment = process.env.ADMIN_PRIVATE_ROUTE?.trim();

  // When a custom ADMIN_PRIVATE_ROUTE is configured, do not expose /admin directly.
  if (customSegment && customSegment !== "studio") {
    notFound();
  }

  return (
    <div className="flex min-h-screen items-center bg-surface py-16">
      <Container className="max-w-xl">
        <Card className="space-y-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-accent">
            Private Administration
          </p>
          <h1 className="font-display text-2xl font-bold text-ink">
            Owner CMS Entry
          </h1>
          <p className="text-sm leading-relaxed text-muted">
            The private dashboard is hosted at{" "}
            <code className="rounded bg-surface px-1.5 py-0.5 font-mono text-xs text-ink">
              /admin/studio
            </code>{" "}
            by default, or at your configured{" "}
            <code className="rounded bg-surface px-1.5 py-0.5 font-mono text-xs text-ink">
              ADMIN_PRIVATE_ROUTE
            </code>{" "}
            segment. Security is enforced via Clerk + Convex server-side checks.
          </p>
          <div className="flex flex-wrap gap-4 pt-1">
            <Link
              href="/admin/studio"
              className="inline-flex rounded-xl bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover"
            >
              Open CMS Dashboard
            </Link>
            <Link
              href="/"
              className="inline-flex items-center text-sm font-medium text-muted hover:text-ink"
            >
              Return to portfolio
            </Link>
          </div>
        </Card>
      </Container>
    </div>
  );
}

export default function AdminIndexPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-surface text-sm text-muted">
          Loading...
        </div>
      }
    >
      <AdminIndexContent />
    </Suspense>
  );
}
