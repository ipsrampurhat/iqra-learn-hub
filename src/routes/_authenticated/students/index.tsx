import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Search, UserPlus, Download, Users } from "lucide-react";

import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { classesQuery, studentsQuery } from "@/lib/queries";
import { downloadFile, inr, shortDate, toCsv } from "@/lib/format";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/_authenticated/students/")({
  component: StudentsPage,
});

function StudentsPage() {
  const { can } = useAuth();
  const students = useQuery(studentsQuery());
  const classes = useQuery(classesQuery());
  const [term, setTerm] = useState("");
  const [classId, setClassId] = useState("all");
  const [status, setStatus] = useState("active");

  const className = (id: string | null) =>
    classes.data?.find((c) => c.id === id)?.name ?? "Unassigned";

  const rows = useMemo(() => {
    const q = term.trim().toLowerCase();
    return (students.data ?? []).filter((s) => {
      if (status !== "all" && s.status !== status) return false;
      if (classId !== "all" && s.class_id !== classId) return false;
      if (!q) return true;
      return [s.full_name, s.student_code, s.guardian_mobile, s.father_name, s.village]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
    });
  }, [students.data, term, classId, status]);

  const monthly = (s: (typeof rows)[number]) =>
    Number(s.monthly_guide_fee) +
    Number(s.extra_guide_fee) +
    Number(s.traveling_fee) +
    Number(s.hostel_fee) +
    Number(s.other_fee) -
    Number(s.discount);

  return (
    <AppShell>
      <PageHeader
        eyebrow="People"
        title="Students"
        description="Every student on record, including archived years. Records are archived, never deleted."
        actions={
          <>
            <Button
              variant="outline"
              onClick={() =>
                downloadFile(
                  `students-${new Date().toISOString().slice(0, 10)}.csv`,
                  toCsv(
                    rows.map((s) => ({
                      ...s,
                      class_name: className(s.class_id),
                      monthly_total: monthly(s),
                    })),
                    [
                      { key: "student_code", label: "Student ID" },
                      { key: "full_name", label: "Name" },
                      { key: "class_name", label: "Class" },
                      { key: "roll_no", label: "Roll" },
                      { key: "father_name", label: "Father" },
                      { key: "guardian_mobile", label: "Mobile" },
                      { key: "village", label: "Village" },
                      { key: "monthly_total", label: "Monthly fee" },
                      { key: "status", label: "Status" },
                    ],
                  ),
                )
              }
            >
              <Download className="mr-2 size-4" /> Export
            </Button>
            {can("students.manage") && (
              <Button asChild>
                <Link to="/students/new">
                  <UserPlus className="mr-2 size-4" /> New admission
                </Link>
              </Button>
            )}
          </>
        }
      />

      <div className="mb-4 flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="Search by name, student ID, mobile or village"
            className="pl-9"
          />
        </div>
        <Select value={classId} onValueChange={setClassId}>
          <SelectTrigger className="sm:w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All classes</SelectItem>
            {(classes.data ?? []).map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="sm:w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="archived">Archived</SelectItem>
            <SelectItem value="all">All records</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {students.isPending ? (
        <div className="space-y-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-14" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border py-16 text-center">
          <Users className="mx-auto size-8 text-muted-foreground" />
          <p className="mt-3 text-sm font-medium">No students match this view</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Try clearing the search or admit your first student.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-border bg-card">
          <div className="hidden grid-cols-[1.6fr_0.8fr_0.9fr_0.8fr_auto] gap-3 border-b border-border bg-muted/50 px-4 py-2.5 lg:grid">
            {["Student", "Class", "Guardian", "Monthly fee", ""].map((h) => (
              <span key={h} className="label-caps">
                {h}
              </span>
            ))}
          </div>
          <ul className="divide-y divide-border">
            {rows.map((s) => (
              <li key={s.id}>
                <Link
                  to="/students/$studentId"
                  params={{ studentId: s.id }}
                  className="grid gap-1.5 px-4 py-3 transition-colors hover:bg-muted/50 lg:grid-cols-[1.6fr_0.8fr_0.9fr_0.8fr_auto] lg:items-center lg:gap-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{s.full_name}</p>
                    <p className="num text-[0.7rem] text-muted-foreground">
                      {s.student_code} · admitted {shortDate(s.admission_date)}
                    </p>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {className(s.class_id)}
                    {s.roll_no ? ` · Roll ${s.roll_no}` : ""}
                  </p>
                  <p className="min-w-0 truncate text-sm text-muted-foreground">
                    {s.guardian_mobile || s.father_name || "—"}
                  </p>
                  <p className="num text-sm">{inr(monthly(s))}</p>
                  <Badge
                    variant={s.status === "active" ? "outline" : "secondary"}
                    className="w-fit text-[0.65rem]"
                  >
                    {s.status === "active" ? "Active" : "Archived"}
                  </Badge>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </AppShell>
  );
}
