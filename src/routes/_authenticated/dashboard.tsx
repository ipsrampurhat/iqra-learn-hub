import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  Users,
  Bus,
  GraduationCap,
  Wallet,
  UserPlus,
  ArrowRight,
  AlertTriangle,
  IdCard,
} from "lucide-react";

import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/layout/PageHeader";
import { StatCard } from "@/components/layout/StatCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/lib/auth";
import {
  classesQuery,
  routesQuery,
  sessionsQuery,
  settingsQuery,
  studentsQuery,
  teacherCountQuery,
} from "@/lib/queries";
import { inr, shortDate } from "@/lib/format";
import { ROLE_LABEL } from "@/lib/roles";

export const Route = createFileRoute("/_authenticated/dashboard")({
  component: DashboardPage,
});

function DashboardPage() {
  const { profile, primaryRole, isStaff, can } = useAuth();
  const students = useQuery(studentsQuery());
  const classes = useQuery(classesQuery());
  const routes = useQuery(routesQuery());
  const sessions = useQuery(sessionsQuery());
  const settings = useQuery(settingsQuery());
  const teachers = useQuery(teacherCountQuery());

  const active = (students.data ?? []).filter((s) => s.status === "active");
  const archived = (students.data ?? []).filter((s) => s.status !== "active");
  const onTransport = active.filter((s) => s.transport_required);
  const monthlyExpected = active.reduce(
    (sum, s) =>
      sum +
      Number(s.monthly_guide_fee) +
      Number(s.extra_guide_fee) +
      Number(s.traveling_fee) +
      Number(s.hostel_fee) +
      Number(s.other_fee) -
      Number(s.discount),
    0,
  );
  const currentSession = sessions.data?.find((s) => s.is_current);
  const missingSession = !currentSession;
  const unassigned = active.filter((s) => !s.class_id);
  const recent = (students.data ?? []).slice(0, 6);

  const byClass = (classes.data ?? []).map((c) => ({
    ...c,
    count: active.filter((s) => s.class_id === c.id).length,
  }));
  const maxClass = Math.max(1, ...byClass.map((c) => c.count));

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  if (!isStaff) {
    return (
      <AppShell>
        <PageHeader
          eyebrow={primaryRole ? ROLE_LABEL[primaryRole] : undefined}
          title={`${greeting}, ${profile?.full_name?.split(" ")[0] ?? "there"}`}
          description="Your portal is being prepared. Fees, attendance and results will appear here as the office publishes them."
        />
      </AppShell>
    );
  }

  return (
    <AppShell>
      <PageHeader
        eyebrow={primaryRole ? ROLE_LABEL[primaryRole] : undefined}
        title={`${greeting}, ${profile?.full_name?.split(" ")[0] ?? "there"}`}
        description={`${settings.data?.org_name ?? "IQRA Public Mission"} · ${
          currentSession ? `Session ${currentSession.label}` : "No academic session set"
        }`}
        actions={
          can("students.manage") && (
            <Button asChild>
              <Link to="/students/new">
                <UserPlus className="mr-2 size-4" /> New admission
              </Link>
            </Button>
          )
        }
      />

      {(missingSession || unassigned.length > 0) && (
        <div className="mb-6 space-y-2">
          {missingSession && (
            <AlertRow
              text="No academic session is marked current. Set one so new admissions are filed correctly."
              actionLabel={can("settings.manage") ? "Open settings" : undefined}
              to="/settings"
            />
          )}
          {unassigned.length > 0 && (
            <AlertRow
              text={`${unassigned.length} active student${unassigned.length > 1 ? "s have" : " has"} no class assigned.`}
              actionLabel="Review students"
              to="/students"
            />
          )}
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {students.isPending ? (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-[104px]" />)
        ) : (
          <>
            <StatCard
              label="Active students"
              value={active.length}
              hint={`${archived.length} archived record${archived.length === 1 ? "" : "s"} kept`}
              icon={<Users className="size-4" />}
            />
            <StatCard
              label="Expected monthly fees"
              value={inr(monthlyExpected)}
              hint="Guide, transport, hostel and other charges, less discounts"
              icon={<Wallet className="size-4" />}
              tone="gold"
            />
            <StatCard
              label="On transport"
              value={onTransport.length}
              hint={`${(routes.data ?? []).filter((r) => r.is_active).length} active routes`}
              icon={<Bus className="size-4" />}
              tone="info"
            />
            <StatCard
              label="Teaching staff"
              value={teachers.data ?? 0}
              hint="Active teachers on record"
              icon={<GraduationCap className="size-4" />}
              tone="success"
            />
          </>
        )}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section className="rounded-lg border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <h2 className="text-sm font-semibold">Students by class</h2>
            <Badge variant="outline" className="num">
              {active.length} total
            </Badge>
          </div>
          <div className="divide-y divide-border">
            {byClass.length === 0 && (
              <p className="px-4 py-8 text-center text-sm text-muted-foreground">
                No classes configured yet.
              </p>
            )}
            {byClass.map((c) => (
              <div key={c.id} className="flex items-center gap-3 px-4 py-2.5">
                <span className="w-24 shrink-0 truncate text-sm">{c.name}</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${(c.count / maxClass) * 100}%` }}
                  />
                </div>
                <span className="num w-8 shrink-0 text-right text-sm font-medium">{c.count}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-lg border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <h2 className="text-sm font-semibold">Latest admissions</h2>
            <Link
              to="/students"
              className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
            >
              All students <ArrowRight className="size-3" />
            </Link>
          </div>
          <ul className="divide-y divide-border">
            {recent.length === 0 && (
              <li className="px-4 py-8 text-center text-sm text-muted-foreground">
                No students admitted yet.
              </li>
            )}
            {recent.map((s) => (
              <li key={s.id}>
                <Link
                  to="/students/$studentId"
                  params={{ studentId: s.id }}
                  className="flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-muted/60"
                >
                  <span className="grid size-8 shrink-0 place-items-center rounded-md bg-primary-soft text-primary">
                    <IdCard className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{s.full_name}</span>
                    <span className="num block text-[0.7rem] text-muted-foreground">
                      {s.student_code} · {shortDate(s.admission_date)}
                    </span>
                  </span>
                  {s.status !== "active" && (
                    <Badge variant="secondary" className="shrink-0 text-[0.65rem]">
                      Archived
                    </Badge>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </AppShell>
  );
}

function AlertRow({
  text,
  actionLabel,
  to,
}: {
  text: string;
  actionLabel?: string | undefined;
  to: "/settings" | "/students";
}) {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-lg border border-warning/30 bg-warning-soft px-4 py-3">
      <AlertTriangle className="size-4 shrink-0 text-warning-foreground" />
      <p className="min-w-0 flex-1 text-sm text-warning-foreground">{text}</p>
      {actionLabel && (
        <Button asChild size="sm" variant="outline" className="bg-card">
          <Link to={to}>{actionLabel}</Link>
        </Button>
      )}
    </div>
  );
}
