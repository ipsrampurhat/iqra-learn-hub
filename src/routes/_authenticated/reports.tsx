import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Bus, Download, GraduationCap, IndianRupee, Percent, Users } from "lucide-react";

import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/layout/PageHeader";
import { StatCard } from "@/components/layout/StatCard";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  attendanceRangeQuery,
  classesQuery,
  invoicesForMonthQuery,
  paymentsQuery,
  routesQuery,
  studentsQuery,
  teachersQuery,
} from "@/lib/queries";
import { monthLabel, recentMonths } from "@/lib/fees";
import { downloadFile, inr, toCsv } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/reports")({
  component: ReportsPage,
});

function monthBounds(month: string) {
  const d = new Date(month);
  const from = month;
  const to = new Date(d.getFullYear(), d.getMonth() + 1, 0).toISOString().slice(0, 10);
  return { from, to };
}

function ReportsPage() {
  const months = recentMonths(12);
  const [month, setMonth] = useState(months[0]!);
  const { from, to } = monthBounds(month);

  const students = useQuery(studentsQuery());
  const teachers = useQuery(teachersQuery());
  const classes = useQuery(classesQuery());
  const routes = useQuery(routesQuery());
  const invoices = useQuery(invoicesForMonthQuery(month));
  const payments = useQuery(paymentsQuery());
  const attendance = useQuery(attendanceRangeQuery(from, to));

  const active = useMemo(
    () => (students.data ?? []).filter((s) => s.status === "active"),
    [students.data],
  );

  const billed = (invoices.data ?? []).reduce((sum, i) => sum + Number(i.total_amount), 0);
  const collected = (payments.data ?? [])
    .filter((p) => !p.is_cancelled && p.paid_on >= from && p.paid_on <= to)
    .reduce((sum, p) => sum + Number(p.amount), 0);
  const outstanding = Math.max(billed - collected, 0);

  const attendanceRows = attendance.data ?? [];
  const presentCount = attendanceRows.filter((a) => a.status === "present" || a.status === "late")
    .length;
  const attendancePct =
    attendanceRows.length > 0 ? Math.round((presentCount / attendanceRows.length) * 100) : 0;

  const classRows = useMemo(() => {
    return (classes.data ?? []).map((c) => {
      const roster = active.filter((s) => s.class_id === c.id);
      const classAttendance = attendanceRows.filter((a) => a.class_id === c.id);
      const classPresent = classAttendance.filter(
        (a) => a.status === "present" || a.status === "late",
      ).length;
      const classBilled = (invoices.data ?? [])
        .filter((i) => i.class_id === c.id)
        .reduce((sum, i) => sum + Number(i.total_amount), 0);
      const rosterIds = new Set(roster.map((s) => s.id));
      const classCollected = (payments.data ?? [])
        .filter(
          (p) =>
            !p.is_cancelled && p.paid_on >= from && p.paid_on <= to && rosterIds.has(p.student_id),
        )
        .reduce((sum, p) => sum + Number(p.amount), 0);
      return {
        name: c.name,
        students: roster.length,
        riders: roster.filter((s) => s.transport_required).length,
        attendance:
          classAttendance.length > 0
            ? `${Math.round((classPresent / classAttendance.length) * 100)}%`
            : "—",
        billed: classBilled,
        collected: classCollected,
        due: Math.max(classBilled - classCollected, 0),
      };
    });
  }, [classes.data, active, attendanceRows, invoices.data, payments.data, from, to]);

  const exportCsv = () => {
    const csv = toCsv(
      classRows.map((r) => ({
        ...r,
        billed: r.billed,
        collected: r.collected,
        due: r.due,
      })),
      [
        { key: "name", label: "Class" },
        { key: "students", label: "Students" },
        { key: "riders", label: "Bus riders" },
        { key: "attendance", label: "Attendance" },
        { key: "billed", label: "Billed" },
        { key: "collected", label: "Collected" },
        { key: "due", label: "Outstanding" },
      ],
    );
    downloadFile(`iqra-report-${month}.csv`, csv);
  };

  return (
    <AppShell>
      <PageHeader
        eyebrow="Insight"
        title="Reports"
        description="Enrolment, attendance and fee collection at a glance for the month you pick."
        actions={
          <>
            <Select value={month} onValueChange={setMonth}>
              <SelectTrigger className="w-[12rem]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {months.map((m) => (
                  <SelectItem key={m} value={m}>
                    {monthLabel(m)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="outline" onClick={exportCsv}>
              <Download className="mr-2 size-4" /> Export
            </Button>
          </>
        }
      />

      <div className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label="Active students"
          value={active.length}
          hint={`${(students.data ?? []).length - active.length} archived on record`}
          icon={<Users className="size-5" />}
        />
        <StatCard
          label="Teaching staff"
          value={(teachers.data ?? []).filter((t) => t.status === "active").length}
          icon={<GraduationCap className="size-5" />}
          tone="info"
        />
        <StatCard
          label="Bus riders"
          value={active.filter((s) => s.transport_required).length}
          hint={`${(routes.data ?? []).filter((r) => r.is_active).length} routes running`}
          icon={<Bus className="size-5" />}
          tone="gold"
        />
        <StatCard
          label={`Attendance · ${monthLabel(month)}`}
          value={`${attendancePct}%`}
          hint={`${attendanceRows.length} day-records marked`}
          icon={<Percent className="size-5" />}
          tone="success"
        />
        <StatCard
          label="Collected this month"
          value={inr(collected)}
          hint={`${inr(billed)} billed`}
          icon={<IndianRupee className="size-5" />}
          tone="success"
        />
        <StatCard
          label="Still outstanding"
          value={inr(outstanding)}
          icon={<IndianRupee className="size-5" />}
          tone={outstanding > 0 ? "warning" : "default"}
        />
      </div>

      <div className="overflow-x-auto rounded-lg border border-border bg-card">
        <table className="w-full min-w-[44rem] text-sm">
          <thead className="bg-muted text-left text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-4 py-2.5 font-medium">Class</th>
              <th className="px-4 py-2.5 text-right font-medium">Students</th>
              <th className="px-4 py-2.5 text-right font-medium">Bus riders</th>
              <th className="px-4 py-2.5 text-right font-medium">Attendance</th>
              <th className="px-4 py-2.5 text-right font-medium">Billed</th>
              <th className="px-4 py-2.5 text-right font-medium">Collected</th>
              <th className="px-4 py-2.5 text-right font-medium">Outstanding</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {classRows.map((r) => (
              <tr key={r.name}>
                <td className="px-4 py-2.5 font-medium">{r.name}</td>
                <td className="num px-4 py-2.5 text-right">{r.students}</td>
                <td className="num px-4 py-2.5 text-right">{r.riders}</td>
                <td className="num px-4 py-2.5 text-right">{r.attendance}</td>
                <td className="num px-4 py-2.5 text-right">{inr(r.billed)}</td>
                <td className="num px-4 py-2.5 text-right">{inr(r.collected)}</td>
                <td className="num px-4 py-2.5 text-right">{inr(r.due)}</td>
              </tr>
            ))}
            {classRows.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center text-muted-foreground">
                  No classes set up yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
}
