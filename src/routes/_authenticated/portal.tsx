import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { BookOpen, CalendarCheck, IndianRupee, Trophy } from "lucide-react";

import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/layout/PageHeader";
import { StatCard } from "@/components/layout/StatCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  allExamSubjectsQuery,
  attendanceForStudentQuery,
  classesQuery,
  examsQuery,
  homeworkQuery,
  marksForStudentQuery,
  paymentsQuery,
  studentInvoicesQuery,
  studentsQuery,
} from "@/lib/queries";
import { grade, percentOf } from "@/lib/exams";
import { monthLabel } from "@/lib/fees";
import { inr, shortDate } from "@/lib/format";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/_authenticated/portal")({
  component: PortalPage,
});

function PortalPage() {
  const { profile } = useAuth();
  const students = useQuery(studentsQuery());
  const classes = useQuery(classesQuery());

  const mine = students.data ?? [];
  const [selected, setSelected] = useState<string | null>(null);
  const child = mine.find((s) => s.id === selected) ?? mine[0] ?? null;

  const invoices = useQuery({ ...studentInvoicesQuery(child?.id ?? ""), enabled: !!child });
  const payments = useQuery({ ...paymentsQuery(child?.id ?? ""), enabled: !!child });
  const attendance = useQuery({
    ...attendanceForStudentQuery(child?.id ?? ""),
    enabled: !!child,
  });
  const homework = useQuery({
    ...homeworkQuery(child?.class_id ?? undefined),
    enabled: !!child,
  });
  const marks = useQuery({ ...marksForStudentQuery(child?.id ?? ""), enabled: !!child });
  const exams = useQuery(examsQuery());
  const subjects = useQuery(allExamSubjectsQuery());

  const billed = (invoices.data ?? []).reduce((sum, i) => sum + Number(i.total_amount), 0);
  const paid = (payments.data ?? [])
    .filter((p) => !p.is_cancelled)
    .reduce((sum, p) => sum + Number(p.amount), 0);
  const due = Math.max(billed - paid, 0);

  const attendanceRows = attendance.data ?? [];
  const presentDays = attendanceRows.filter(
    (a) => a.status === "present" || a.status === "late",
  ).length;
  const attendancePct =
    attendanceRows.length > 0 ? Math.round((presentDays / attendanceRows.length) * 100) : 0;

  const results = useMemo(() => {
    if (!child) return [];
    const grid: Record<string, string> = {};
    for (const m of marks.data ?? []) {
      grid[`${child.id}:${m.exam_subject_id}`] = m.is_absent
        ? "A"
        : m.marks_obtained === null
          ? ""
          : String(m.marks_obtained);
    }
    return (exams.data ?? [])
      .filter((e) => e.is_published && e.class_id === child.class_id)
      .map((e) => {
        const subs = (subjects.data ?? []).filter((s) => s.exam_id === e.id);
        let obtained = 0;
        let max = 0;
        for (const sub of subs) {
          const raw = grid[`${child.id}:${sub.id}`];
          if (raw === undefined || raw === "") continue;
          max += Number(sub.max_marks);
          if (raw.toUpperCase() !== "A") obtained += Number(raw) || 0;
        }
        const pct = percentOf({ obtained, max });
        return { exam: e, obtained, max, pct, rows: subs, grid };
      })
      .filter((r) => r.max > 0);
  }, [child, marks.data, exams.data, subjects.data]);

  const className = classes.data?.find((c) => c.id === child?.class_id)?.name ?? "—";

  return (
    <AppShell>
      <PageHeader
        eyebrow="Family portal"
        title={`Welcome${profile?.full_name ? `, ${profile.full_name}` : ""}`}
        description="Fees, attendance, homework and published results for your family."
      />

      {!child ? (
        <div className="rounded-lg border border-dashed border-border bg-card px-6 py-12 text-center">
          <p className="text-sm text-muted-foreground">
            Your children's records will show here as soon as the office links them to your account.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {mine.length > 1 && (
            <div className="flex flex-wrap gap-2">
              {mine.map((s) => (
                <Button
                  key={s.id}
                  size="sm"
                  variant={s.id === child.id ? "default" : "outline"}
                  onClick={() => setSelected(s.id)}
                >
                  {s.full_name}
                </Button>
              ))}
            </div>
          )}

          <div className="rounded-lg border border-border bg-card p-4">
            <h2 className="font-display text-lg font-semibold">{child.full_name}</h2>
            <p className="text-sm text-muted-foreground">
              <span className="num">{child.student_code}</span> · {className}
              {child.roll_no ? ` · Roll ${child.roll_no}` : ""}
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <StatCard
              label="Fees outstanding"
              value={inr(due)}
              hint={`${inr(paid)} paid of ${inr(billed)}`}
              icon={<IndianRupee className="size-5" />}
              tone={due > 0 ? "warning" : "success"}
            />
            <StatCard
              label="Attendance"
              value={`${attendancePct}%`}
              hint={`${presentDays} of ${attendanceRows.length} days marked present`}
              icon={<CalendarCheck className="size-5" />}
              tone="success"
            />
            <StatCard
              label="Published results"
              value={results.length}
              icon={<Trophy className="size-5" />}
              tone="gold"
            />
          </div>

          <section>
            <h3 className="mb-2 flex items-center gap-2 font-display text-base font-semibold">
              <BookOpen className="size-4" /> Recent homework
            </h3>
            <div className="divide-y divide-border rounded-lg border border-border bg-card">
              {(homework.data ?? []).slice(0, 8).map((h) => (
                <div key={h.id} className="px-4 py-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="secondary">{h.subject}</Badge>
                    <p className="text-sm font-medium">{h.title}</p>
                    <span className="ml-auto text-xs text-muted-foreground">
                      {shortDate(h.given_date)}
                      {h.due_date ? ` · due ${shortDate(h.due_date)}` : ""}
                    </span>
                  </div>
                  {h.details && (
                    <p className="mt-1 text-sm text-muted-foreground">{h.details}</p>
                  )}
                </div>
              ))}
              {(homework.data ?? []).length === 0 && (
                <p className="px-4 py-8 text-center text-sm text-muted-foreground">
                  No homework posted yet.
                </p>
              )}
            </div>
          </section>

          <section>
            <h3 className="mb-2 flex items-center gap-2 font-display text-base font-semibold">
              <Trophy className="size-4" /> Results
            </h3>
            <div className="space-y-3">
              {results.map((r) => (
                <div key={r.exam.id} className="rounded-lg border border-border bg-card p-4">
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <p className="font-medium">{r.exam.name}</p>
                    <Badge variant="secondary" className="num">
                      {r.obtained} / {r.max}
                    </Badge>
                    <Badge className="bg-success text-success-foreground">
                      {r.pct}% · {grade(r.pct)}
                    </Badge>
                  </div>
                  <table className="w-full text-sm">
                    <tbody className="divide-y divide-border">
                      {r.rows.map((sub) => {
                        const raw = r.grid[`${child.id}:${sub.id}`] ?? "";
                        return (
                          <tr key={sub.id}>
                            <td className="py-1.5">{sub.name}</td>
                            <td className="num py-1.5 text-right text-muted-foreground">
                              {raw === ""
                                ? "—"
                                : raw.toUpperCase() === "A"
                                  ? "Absent"
                                  : `${raw} / ${sub.max_marks}`}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ))}
              {results.length === 0 && (
                <p className="rounded-lg border border-border bg-card px-4 py-8 text-center text-sm text-muted-foreground">
                  Results appear here once the school publishes them.
                </p>
              )}
            </div>
          </section>

          <section>
            <h3 className="mb-2 flex items-center gap-2 font-display text-base font-semibold">
              <IndianRupee className="size-4" /> Fee history
            </h3>
            <div className="divide-y divide-border rounded-lg border border-border bg-card">
              {(invoices.data ?? []).slice(0, 12).map((i) => (
                <div key={i.id} className="flex items-center gap-3 px-4 py-2.5 text-sm">
                  <span>{monthLabel(i.period_month)}</span>
                  <span className="num ml-auto">{inr(Number(i.total_amount))}</span>
                  <Badge variant={i.status === "paid" ? "default" : "outline"}>{i.status}</Badge>
                </div>
              ))}
              {(invoices.data ?? []).length === 0 && (
                <p className="px-4 py-8 text-center text-sm text-muted-foreground">
                  No bills raised yet.
                </p>
              )}
            </div>
          </section>
        </div>
      )}
    </AppShell>
  );
}
