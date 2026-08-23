import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Download, Plus, Search } from "lucide-react";

import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { teachersQuery } from "@/lib/queries";
import { downloadFile, inr, shortDate, toCsv } from "@/lib/format";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/_authenticated/teachers/")({
  component: TeachersPage,
});

const EMPLOYMENT_LABEL: Record<string, string> = {
  active: "Working",
  on_leave: "On leave",
  resigned: "Resigned",
};

function TeachersPage() {
  const { can } = useAuth();
  const teachers = useQuery(teachersQuery());
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("active");

  const rows = useMemo(() => {
    const term = search.trim().toLowerCase();
    return (teachers.data ?? []).filter((t) => {
      if (status !== "all" && t.status !== status) return false;
      if (!term) return true;
      return [t.full_name, t.teacher_code, t.subject, t.mobile]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(term));
    });
  }, [teachers.data, search, status]);

  return (
    <AppShell>
      <PageHeader
        eyebrow="People"
        title="Teachers"
        description="Staff records with automatically generated teacher ID numbers."
        actions={
          <>
            <Button
              variant="outline"
              onClick={() =>
                downloadFile(
                  "teachers.csv",
                  toCsv(rows as unknown as Record<string, unknown>[], [
                    { key: "teacher_code", label: "Teacher ID" },
                    { key: "full_name", label: "Name" },
                    { key: "designation", label: "Designation" },
                    { key: "subject", label: "Subject" },
                    { key: "mobile", label: "Mobile" },
                    { key: "monthly_salary", label: "Monthly salary" },
                    { key: "employment_status", label: "Employment" },
                  ]),
                )
              }
            >
              <Download className="mr-2 size-4" /> Export
            </Button>
            {can("teachers.manage") && (
              <Button asChild>
                <Link to="/teachers/new">
                  <Plus className="mr-2 size-4" /> Add teacher
                </Link>
              </Button>
            )}
          </>
        }
      />

      <div className="mb-4 flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Search by name, teacher ID, subject or mobile"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="sm:w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="active">Current staff</SelectItem>
            <SelectItem value="archived">Archived</SelectItem>
            <SelectItem value="all">Everyone</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="overflow-x-auto rounded-lg border border-border bg-card">
        <table className="w-full min-w-[46rem] text-sm">
          <thead className="bg-muted text-left text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-4 py-2.5 font-medium">Teacher ID</th>
              <th className="px-4 py-2.5 font-medium">Name</th>
              <th className="px-4 py-2.5 font-medium">Subject</th>
              <th className="px-4 py-2.5 font-medium">Mobile</th>
              <th className="px-4 py-2.5 font-medium">Joined</th>
              <th className="px-4 py-2.5 font-medium">Salary</th>
              <th className="px-4 py-2.5 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((t) => (
              <tr key={t.id} className="hover:bg-muted/60">
                <td className="px-4 py-2.5">
                  <Link
                    to="/teachers/$teacherId"
                    params={{ teacherId: t.id }}
                    className="num text-primary hover:underline"
                  >
                    {t.teacher_code}
                  </Link>
                </td>
                <td className="px-4 py-2.5 font-medium">{t.full_name}</td>
                <td className="px-4 py-2.5 text-muted-foreground">{t.subject ?? "—"}</td>
                <td className="px-4 py-2.5 text-muted-foreground">{t.mobile ?? "—"}</td>
                <td className="px-4 py-2.5 text-muted-foreground">{shortDate(t.joining_date)}</td>
                <td className="num px-4 py-2.5">{inr(t.monthly_salary)}</td>
                <td className="px-4 py-2.5">
                  {t.status !== "active" ? (
                    <Badge variant="secondary">Archived</Badge>
                  ) : (
                    <Badge variant="outline">
                      {EMPLOYMENT_LABEL[t.employment_status] ?? t.employment_status}
                    </Badge>
                  )}
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center text-muted-foreground">
                  {teachers.isPending ? "Loading teachers…" : "No teachers match this view."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
}
