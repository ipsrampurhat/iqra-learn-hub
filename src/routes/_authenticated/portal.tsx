import { createFileRoute } from "@tanstack/react-router";

import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/layout/PageHeader";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/_authenticated/portal")({
  component: PortalPage,
});

function PortalPage() {
  const { profile } = useAuth();
  return (
    <AppShell>
      <PageHeader
        eyebrow="Family portal"
        title={`Welcome${profile?.full_name ? `, ${profile.full_name}` : ""}`}
        description="Fees, attendance, homework and results for your children will appear here."
      />
      <div className="rounded-lg border border-dashed border-border bg-card px-6 py-12 text-center">
        <p className="text-sm text-muted-foreground">
          Your children's records will show here as soon as the office links them to your account.
        </p>
      </div>
    </AppShell>
  );
}
