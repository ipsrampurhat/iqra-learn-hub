import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { CheckCheck, Loader2, Save } from "lucide-react";

import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/layout/PageHeader";
import { StatCard } from "@/components/layout/StatCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { attendanceForDateQuery, classesQuery, studentsQuery } from "@/lib/queries";
import { logActivity } from "@/lib/activity";
import { shortDate } from "@/lib/format";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/_authenticated/attendance")({
  component: AttendancePage,
});

const STATUSES = [
  { value: "present", label: "Present" },
  { value: "absent", label: "Absent" },
  { value: "late", label: "Late" },
  { value: "leave", label: "Leave" },
] as const;

const TONE: Record<string, string> = {
  present: "bg-success text-success-foreground",
  absent: "bg-destructive text-destructive-foreground",
  late: "bg-warning text-warning-foreground",
  leave: "bg-secondary text-secondary-foreground",
};

function AttendancePage() {
  const { can, profile } = useAuth();
  const queryClient = useQueryClient();
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [classId, setClassId] = useState<string>("");
  const [marks, setMarks] = useState<Record<string, string>>({});

  const classes = useQuery(classesQuery());
  const students = useQuery(studentsQuery());
  const existing = useQuery(attendanceForDateQuery(date));

  useEffect(() => {
    if (!classId && classes.data?.[0]) setClassId(classes.data[0].id);
  }, [classes.data, classId]);

  const roster = useMemo(
    () =>
      (students.data ?? []).filter((s) => s.status === "active" && s.class_id === classId),
    [students.data, classId],
  );

  useEffect(() => {
    const next: Record<string, string> = {};
    for (const row of existing.data ?? []) next[row.student_id] = row.status;
    setMarks(next);
  }, [existing.data, date]);

  const counts = useMemo(() => {
    const marked = roster.filter((s) => marks[s.id]);
    return {
      present: marked.filter((s) => marks[s.id] === "present").length,
      absent: marked.filter((s) => marks[s.id] === "absent").length,
      other: marked.filter((s) => marks[s.id] === "late" || marks[s.id] === "leave").length,
      pending: roster.length - marked.length,
    };
  }, [roster, marks]);

  const save = useMutation({
    mutationFn: async () => {
      const rows = roster
        .filter((s) => marks[s.id])
        .map((s) => ({
          student_id: s.id,
          class_id: s.class_id,
          section_id: s.section_id,
          attend_date: date,
          status: marks[s.id] as string,
          marked_by_name: profile?.full_name ?? null,
        }));
      if (rows.length === 0) throw new Error("Mark at least one student first");
      const { error } = await supabase
        .from("attendance")
        .upsert(rows, { onConflict: "student_id,attend_date" });
      if (error) throw error;
      await logActivity({
        action: "attendance_saved",
        entityType: "attendance",
        entityLabel: `${rows.length} students on ${shortDate(date)}`,
      });
      return rows.length;
    },
    onSuccess: (count) => {
      void queryClient.invalidateQueries({ queryKey: ["attendance", date] });
      toast.success(`Attendance saved for ${count} students`);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const editable = can("attendance.manage");

  return (
    <AppShell>
      <PageHeader
        eyebrow="Operations"
        title="Daily attendance"
        description={`Mark who is present for ${shortDate(date)}. Saved records can be corrected any time.`}
        actions={
          editable && (
            <>
              <Button
                variant="outline"
                onClick={() =>
                  setMarks((prev) => {
                    const next = { ...prev };
                    for (const s of roster) next[s.id] = "present";
                    return next;
                  })
                }
              >
                <CheckCheck className="mr-2 size-4" /> Mark all present
              </Button>
              <Button onClick={() => save.mutate()} disabled={save.isPending}>
                {save.isPending ? (
                  <Loader2 className="mr-2 size-4 animate-spin" />
                ) : (
                  <Save className="mr-2 size-4" />
                )}
                Save attendance
              </Button>
            </>
          )
        }
      />

      <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Present" value={String(counts.present)} tone="success" />
        <StatCard label="Absent" value={String(counts.absent)} tone="warning" />
        <StatCard label="Late / leave" value={String(counts.other)} />
        <StatCard label="Not marked yet" value={String(counts.pending)} />
      </div>

      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:max-w-xl">
        <div className="space-y-1.5">
          <Label htmlFor="date">Date</Label>
          <Input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label>Class</Label>
          <Select value={classId} onValueChange={setClassId}>
            <SelectTrigger>
              <SelectValue placeholder="Select class" />
            </SelectTrigger>
            <SelectContent>
              {(classes.data ?? []).map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
        {roster.map((s) => (
          <li key={s.id} className="flex flex-wrap items-center gap-3 px-4 py-2.5">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{s.full_name}</p>
              <p className="num text-xs text-muted-foreground">
                {s.student_code}
                {s.roll_no ? ` · Roll ${s.roll_no}` : ""}
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {STATUSES.map((st) => {
                const active = marks[s.id] === st.value;
                return (
                  <button
                    key={st.value}
                    type="button"
                    disabled={!editable}
                    onClick={() => setMarks((prev) => ({ ...prev, [s.id]: st.value }))}
                    className={`rounded-md border px-2.5 py-1 text-xs font-medium transition ${
                      active
                        ? `border-transparent ${TONE[st.value]}`
                        : "border-border text-muted-foreground hover:bg-muted"
                    } ${editable ? "" : "opacity-70"}`}
                  >
                    {st.label}
                  </button>
                );
              })}
            </div>
          </li>
        ))}
        {roster.length === 0 && (
          <li className="px-4 py-12 text-center text-sm text-muted-foreground">
            {students.isPending ? "Loading…" : "No active students in this class yet."}
          </li>
        )}
      </ul>
    </AppShell>
  );
}
