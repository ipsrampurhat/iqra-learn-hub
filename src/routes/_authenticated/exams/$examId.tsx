import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ArrowLeft, Eye, EyeOff, Loader2, Plus, Printer, Save } from "lucide-react";

import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Logo } from "@/components/brand/Logo";
import { supabase } from "@/integrations/supabase/client";
import {
  classesQuery,
  examMarksQuery,
  examQuery,
  examSubjectsQuery,
  settingsQuery,
  studentsQuery,
  type ExamSubjectRow,
  type StudentRow,
} from "@/lib/queries";
import { logActivity } from "@/lib/activity";
import { shortDate } from "@/lib/format";
import { grade, percentOf, resultTotals } from "@/lib/exams";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/_authenticated/exams/$examId")({
  component: ExamDetailPage,
});

function ExamDetailPage() {
  const { examId } = useParams({ from: "/_authenticated/exams/$examId" });
  const { can } = useAuth();
  const queryClient = useQueryClient();

  const exam = useQuery(examQuery(examId));
  const subjects = useQuery(examSubjectsQuery(examId));
  const marks = useQuery(examMarksQuery(examId));
  const students = useQuery(studentsQuery());
  const classes = useQuery(classesQuery());
  const settings = useQuery(settingsQuery());

  const [grid, setGrid] = useState<Record<string, string>>({});
  const [subjectOpen, setSubjectOpen] = useState(false);
  const [subjectForm, setSubjectForm] = useState({ name: "", max_marks: "100", pass_marks: "33" });
  const [printing, setPrinting] = useState(false);

  const roster = useMemo(
    () =>
      (students.data ?? []).filter(
        (s) => s.status === "active" && s.class_id === exam.data?.class_id,
      ),
    [students.data, exam.data?.class_id],
  );

  useEffect(() => {
    const next: Record<string, string> = {};
    for (const m of marks.data ?? []) {
      next[`${m.student_id}:${m.exam_subject_id}`] = m.is_absent
        ? "A"
        : m.marks_obtained === null
          ? ""
          : String(m.marks_obtained);
    }
    setGrid(next);
  }, [marks.data]);

  const addSubject = useMutation({
    mutationFn: async () => {
      if (!subjectForm.name.trim()) throw new Error("Enter the subject name");
      const { error } = await supabase.from("exam_subjects").insert({
        exam_id: examId,
        name: subjectForm.name.trim(),
        max_marks: Number(subjectForm.max_marks) || 100,
        pass_marks: Number(subjectForm.pass_marks) || 33,
        sort_order: (subjects.data ?? []).length,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["exam_subjects", examId] });
      setSubjectOpen(false);
      setSubjectForm({ name: "", max_marks: "100", pass_marks: "33" });
      toast.success("Subject added");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const saveMarks = useMutation({
    mutationFn: async () => {
      const rows: {
        exam_id: string;
        exam_subject_id: string;
        student_id: string;
        marks_obtained: number | null;
        is_absent: boolean;
      }[] = [];
      for (const s of roster) {
        for (const sub of subjects.data ?? []) {
          const raw = (grid[`${s.id}:${sub.id}`] ?? "").trim();
          if (raw === "") continue;
          const absent = raw.toUpperCase() === "A";
          rows.push({
            exam_id: examId,
            exam_subject_id: sub.id,
            student_id: s.id,
            marks_obtained: absent ? null : Number(raw),
            is_absent: absent,
          });
        }
      }
      if (rows.length === 0) throw new Error("Enter some marks first");
      const { error } = await supabase
        .from("exam_marks")
        .upsert(rows, { onConflict: "exam_subject_id,student_id" });
      if (error) throw error;
      await logActivity({
        action: "marks_saved",
        entityType: "exam",
        entityId: examId,
        entityLabel: `${rows.length} marks for ${exam.data?.name ?? "exam"}`,
      });
      return rows.length;
    },
    onSuccess: (count) => {
      void queryClient.invalidateQueries({ queryKey: ["exam_marks", examId] });
      toast.success(`${count} marks saved`);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const togglePublish = useMutation({
    mutationFn: async (next: boolean) => {
      const { error } = await supabase
        .from("exams")
        .update({ is_published: next })
        .eq("id", examId);
      if (error) throw error;
      await logActivity({
        action: next ? "results_published" : "results_unpublished",
        entityType: "exam",
        entityId: examId,
        entityLabel: exam.data?.name ?? null,
      });
    },
    onSuccess: (_d, next) => {
      void queryClient.invalidateQueries({ queryKey: ["exam", examId] });
      void queryClient.invalidateQueries({ queryKey: ["exams"] });
      toast.success(next ? "Results are now visible to families" : "Results hidden from families");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (exam.isPending) {
    return (
      <AppShell>
        <Skeleton className="h-40" />
      </AppShell>
    );
  }

  const e = exam.data;
  if (!e) {
    return (
      <AppShell>
        <PageHeader title="Exam not found" />
        <Button asChild variant="outline">
          <Link to="/exams">Back to exams</Link>
        </Button>
      </AppShell>
    );
  }

  const subs = subjects.data ?? [];
  const className = classes.data?.find((c) => c.id === e.class_id)?.name ?? "—";
  const editable = can("exams.manage");

  const markFor = (studentId: string, subjectId: string) => grid[`${studentId}:${subjectId}`] ?? "";

  return (
    <AppShell>
      <PageHeader
        eyebrow={`${className} · ${shortDate(e.start_date)}`}
        title={e.name}
        description="Enter marks subject by subject. Type A when a child was absent."
        actions={
          <>
            <Button variant="outline" onClick={() => setPrinting(true)}>
              <Printer className="mr-2 size-4" /> Report cards
            </Button>
            {editable && (
              <>
                <Button variant="outline" onClick={() => setSubjectOpen(true)}>
                  <Plus className="mr-2 size-4" /> Add subject
                </Button>
                <Button
                  variant="outline"
                  onClick={() => togglePublish.mutate(!e.is_published)}
                  disabled={togglePublish.isPending}
                >
                  {e.is_published ? (
                    <EyeOff className="mr-2 size-4" />
                  ) : (
                    <Eye className="mr-2 size-4" />
                  )}
                  {e.is_published ? "Unpublish" : "Publish results"}
                </Button>
                <Button onClick={() => saveMarks.mutate()} disabled={saveMarks.isPending}>
                  {saveMarks.isPending ? (
                    <Loader2 className="mr-2 size-4 animate-spin" />
                  ) : (
                    <Save className="mr-2 size-4" />
                  )}
                  Save marks
                </Button>
              </>
            )}
            <Button asChild variant="ghost">
              <Link to="/exams">
                <ArrowLeft className="mr-2 size-4" /> Back
              </Link>
            </Button>
          </>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        {e.is_published ? (
          <Badge className="bg-success text-success-foreground">Results published</Badge>
        ) : (
          <Badge variant="outline">Draft — families cannot see marks yet</Badge>
        )}
        {subs.map((s) => (
          <Badge key={s.id} variant="secondary">
            {s.name} · {s.max_marks}
          </Badge>
        ))}
      </div>

      {subs.length === 0 ? (
        <p className="rounded-lg border border-border bg-card px-4 py-12 text-center text-sm text-muted-foreground">
          Add the exam subjects to start entering marks.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border bg-card">
          <table className="w-full min-w-[40rem] text-sm">
            <thead className="bg-muted text-left text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-2.5 font-medium">Student</th>
                {subs.map((s) => (
                  <th key={s.id} className="px-3 py-2.5 text-center font-medium">
                    {s.name}
                    <span className="block text-[0.65rem] normal-case">of {s.max_marks}</span>
                  </th>
                ))}
                <th className="px-3 py-2.5 text-center font-medium">Total</th>
                <th className="px-3 py-2.5 text-center font-medium">Grade</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {roster.map((s) => {
                const t = resultTotals(s.id, subs, grid);
                return (
                  <tr key={s.id}>
                    <td className="px-4 py-2">
                      <p className="truncate text-sm font-medium">{s.full_name}</p>
                      <p className="num text-xs text-muted-foreground">{s.student_code}</p>
                    </td>
                    {subs.map((sub) => (
                      <td key={sub.id} className="px-2 py-2 text-center">
                        <Input
                          className="num h-9 w-16 text-center"
                          value={markFor(s.id, sub.id)}
                          disabled={!editable}
                          onChange={(ev) =>
                            setGrid((prev) => ({
                              ...prev,
                              [`${s.id}:${sub.id}`]: ev.target.value,
                            }))
                          }
                        />
                      </td>
                    ))}
                    <td className="num px-3 py-2 text-center">
                      {t.obtained} / {t.max}
                    </td>
                    <td className="px-3 py-2 text-center text-xs font-medium">
                      {t.max > 0 ? `${percentOf(t)}% · ${grade(percentOf(t))}` : "—"}
                    </td>
                  </tr>
                );
              })}
              {roster.length === 0 && (
                <tr>
                  <td colSpan={subs.length + 3} className="px-4 py-12 text-center text-muted-foreground">
                    No active students in this class.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={subjectOpen} onOpenChange={setSubjectOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Add subject</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="sname">Subject</Label>
              <Input
                id="sname"
                value={subjectForm.name}
                onChange={(ev) => setSubjectForm({ ...subjectForm, name: ev.target.value })}
                placeholder="Mathematics"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="max">Full marks</Label>
                <Input
                  id="max"
                  value={subjectForm.max_marks}
                  onChange={(ev) => setSubjectForm({ ...subjectForm, max_marks: ev.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="pass">Pass marks</Label>
                <Input
                  id="pass"
                  value={subjectForm.pass_marks}
                  onChange={(ev) => setSubjectForm({ ...subjectForm, pass_marks: ev.target.value })}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setSubjectOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => addSubject.mutate()} disabled={addSubject.isPending}>
              {addSubject.isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
              Add
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={printing} onOpenChange={setPrinting}>
        <DialogContent className="max-h-[85vh] max-w-3xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Report cards — {e.name}</DialogTitle>
          </DialogHeader>
          <div id="print-surface" className="space-y-6">
            {roster.map((s) => (
              <ReportCard
                key={s.id}
                student={s}
                subjects={subs}
                grid={grid}
                examName={e.name}
                className={className}
                orgName={settings.data?.org_name ?? "IQRA Public Mission"}
                orgAddress={settings.data?.address ?? null}
              />
            ))}
          </div>
          <DialogFooter>
            <Button onClick={() => window.print()}>
              <Printer className="mr-2 size-4" /> Print all
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}

function ReportCard({
  student,
  subjects,
  grid,
  examName,
  className,
  orgName,
  orgAddress,
}: {
  student: StudentRow;
  subjects: ExamSubjectRow[];
  grid: Record<string, string>;
  examName: string;
  className: string;
  orgName: string;
  orgAddress: string | null;
}) {
  const t = resultTotals(student.id, subjects, grid);
  const pct = percentOf(t);
  return (
    <article className="break-inside-avoid rounded-lg border border-border bg-card p-4">
      <header className="flex items-center gap-3 border-b border-border pb-3">
        <Logo size={36} />
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-base font-semibold leading-tight">{orgName}</h3>
          <p className="text-xs text-muted-foreground">{orgAddress ?? ""}</p>
        </div>
        <div className="text-right">
          <p className="label-caps">Report card</p>
          <p className="text-xs text-muted-foreground">{examName}</p>
        </div>
      </header>
      <div className="grid gap-x-6 gap-y-1 py-3 text-sm sm:grid-cols-2">
        <p>
          <span className="text-muted-foreground">Student: </span>
          {student.full_name}
        </p>
        <p className="num">
          <span className="text-muted-foreground">ID: </span>
          {student.student_code}
        </p>
        <p>
          <span className="text-muted-foreground">Class: </span>
          {className}
        </p>
        <p>
          <span className="text-muted-foreground">Roll: </span>
          {student.roll_no ?? "—"}
        </p>
      </div>
      <table className="w-full border-t border-border text-sm">
        <thead>
          <tr className="text-left text-xs uppercase tracking-wider text-muted-foreground">
            <th className="py-1.5 font-medium">Subject</th>
            <th className="py-1.5 text-right font-medium">Full</th>
            <th className="py-1.5 text-right font-medium">Obtained</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {subjects.map((sub) => {
            const raw = (grid[`${student.id}:${sub.id}`] ?? "").trim();
            return (
              <tr key={sub.id}>
                <td className="py-1.5">{sub.name}</td>
                <td className="num py-1.5 text-right">{sub.max_marks}</td>
                <td className="num py-1.5 text-right">
                  {raw === "" ? "—" : raw.toUpperCase() === "A" ? "Absent" : raw}
                </td>
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr className="border-t border-border font-semibold">
            <td className="py-1.5">Total</td>
            <td className="num py-1.5 text-right">{t.max}</td>
            <td className="num py-1.5 text-right">{t.obtained}</td>
          </tr>
        </tfoot>
      </table>
      <div className="mt-3 flex flex-wrap justify-between gap-3 border-t border-border pt-2 text-sm">
        <p>
          <span className="text-muted-foreground">Percentage: </span>
          <span className="num font-semibold">{pct}%</span>
        </p>
        <p>
          <span className="text-muted-foreground">Grade: </span>
          <span className="font-semibold">{grade(pct)}</span>
        </p>
        <p className="text-xs text-muted-foreground">Class teacher signature</p>
      </div>
    </article>
  );
}
