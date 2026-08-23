import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";

import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/layout/PageHeader";
import { Badge } from "@/components/ui/badge";
import { profilesQuery, userRolesQuery } from "@/lib/queries";
import { ROLE_LABELS, type AppRole } from "@/lib/roles";
import { shortDate } from "@/lib/format";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/_authenticated/users")({
  component: UsersPage,
});

function UsersPage() {
  const { can } = useAuth();
  const profiles = useQuery(profilesQuery());
  const roles = useQuery(userRolesQuery());

  if (!can("users.manage")) {
    return (
      <AppShell>
        <PageHeader title="Accounts & Roles" description="Only a Super Admin can manage accounts." />
      </AppShell>
    );
  }

  const rolesFor = (userId: string) =>
    (roles.data ?? []).filter((r) => r.user_id === userId).map((r) => r.role as AppRole);

  return (
    <AppShell>
      <PageHeader
        eyebrow="Administration"
        title="Accounts & roles"
        description="Everyone who can sign in to the system, and what they are allowed to do."
      />
      <div className="overflow-hidden rounded-lg border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted text-left text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-4 py-2.5 font-medium">Name</th>
              <th className="px-4 py-2.5 font-medium">Contact</th>
              <th className="px-4 py-2.5 font-medium">Roles</th>
              <th className="px-4 py-2.5 font-medium">Status</th>
              <th className="px-4 py-2.5 font-medium">Added</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {(profiles.data ?? []).map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-2.5 font-medium">{p.full_name ?? "—"}</td>
                <td className="px-4 py-2.5 text-muted-foreground">
                  {p.email ?? p.phone ?? "—"}
                </td>
                <td className="px-4 py-2.5">
                  <div className="flex flex-wrap gap-1">
                    {rolesFor(p.id).map((r) => (
                      <Badge key={r} variant="outline">
                        {ROLE_LABELS[r]}
                      </Badge>
                    ))}
                    {rolesFor(p.id).length === 0 && (
                      <span className="text-muted-foreground">No role yet</span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-2.5">
                  {p.is_active ? (
                    <Badge className="bg-success text-success-foreground">Active</Badge>
                  ) : (
                    <Badge variant="secondary">Disabled</Badge>
                  )}
                </td>
                <td className="px-4 py-2.5 text-muted-foreground">{shortDate(p.created_at)}</td>
              </tr>
            ))}
            {(profiles.data ?? []).length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-muted-foreground">
                  No accounts yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
}
