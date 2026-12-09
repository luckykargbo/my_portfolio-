import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { AdminGate } from "@/features/admin/components/admin-gate";

export const metadata: Metadata = {
  title: "Owner CMS",
  robots: {
    index: false,
    follow: false,
  },
};

async function PrivateAdminRouteCheck({
  params,
}: {
  params: Promise<{ privateRoute: string }>;
}) {
  await connection();
  const { privateRoute } = await params;
  const configuredSegment =
    process.env.ADMIN_PRIVATE_ROUTE?.trim() || "studio";

  if (privateRoute !== configuredSegment) {
    notFound();
  }

  return <AdminGate />;
}

export default function PrivateAdminPage({
  params,
}: {
  params: Promise<{ privateRoute: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-surface text-sm text-muted">
          Loading private workspace...
        </div>
      }
    >
      <PrivateAdminRouteCheck params={params} />
    </Suspense>
  );
}
