import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";

import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/layout/PageHeader";
import { activityQuery } from "@/lib/queries";
import { longDateTime } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/activity")({
  component: ActivityPage,
});

const WORDING: Record<string, string> = {
  student_created: "admitted a new student",
  student_updated: "updated a student record",
  student_archived: "archived a student record",
  student_restored: "restored a student record",
  settings_updated: "changed institution settings",
  session_created: "added an academic session",
  account_created: "created a sign-in account",
};

function ActivityPage() {
  const activity = useQuery(activityQuery());
  const rows = activity.data ?? [];

  return (
    <AppShell>
      <PageHeader
        eyebrow="Administration"
        title="Activity trail"
        description="A plain-language record of changes made in the system."
      />
      <ol className="space-y-2">
        {rows.map((a) => (
          <li key={a.id} className="rounded-lg border border-border bg-card px-4 py-3">
            <p className="text-sm">
              <span className="font-medium">{a.actor_name ?? "Someone"}</span>{" "}
              {WORDING[a.action] ?? a.action.replaceAll("_", " ")}
              {a.entity_label ? ` — ${a.entity_label}` : ""}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">{longDateTime(a.created_at)}</p>
          </li>
        ))}
        {rows.length === 0 && (
          <li className="rounded-lg border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">
            Nothing recorded yet.
          </li>
        )}
      </ol>
    </AppShell>
  );
}
