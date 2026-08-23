import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ClipboardList, Loader2, Plus } from "lucide-react";

import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { classesQuery, examsQuery, sessionsQuery } from "@/lib/queries";
import { logActivity } from "@/lib/activity";
import { shortDate } from "@/lib/format";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/_authenticated/exams/")({
  component: ExamsPage,
});

export const EXAM_TYPES = [
  { value: "unit_test", label: "Unit test" },
  { value: "half_yearly", label: "Half yearly" },
  { value: "annual", label: "Annual exam" },
  { value: "monthly", label: "Monthly test" },
] as const;

function ExamsPage() {
  const { can } = useAuth();
  const queryClient = useQueryClient();
  const exams = useQuery(examsQuery());
  const classes = useQuery(classesQuery());
  const sessions = useQuery(sessionsQuery());

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    exam_type: "unit_test",
    class_id: "",
    start_date: new Date().toISOString().slice(0, 10),
  });

  const create = useMutation({
    mutationFn: async () => {
      if (!form.name.trim()) throw new Error("Give the exam a name");
      if (!form.class_id) throw new Error("Choose the class");
      const currentSession = sessions.data?.find((s) => s.is_current) ?? sessions.data?.[0];
      const { error } = await supabase.from("exams").insert({
        name: form.name.trim(),
        exam_type: form.exam_type,
        class_id: form.class_id,
        session_id: currentSession?.id ?? null,
        start_date: form.start_date || null,
      });
      if (error) throw error;
      await logActivity({
        action: "exam_created",
        entityType: "exam",
        entityLabel: form.name.trim(),
      });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["exams"] });
      setOpen(false);
      setForm({ ...form, name: "" });
      toast.success("Exam created — add subjects next");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const className = (id: string | null) =>
    classes.data?.find((c) => c.id === id)?.name ?? "All classes";

  return (
    <AppShell>
      <PageHeader
        eyebrow="Operations"
        title="Exams & results"
        description="Create an exam, enter subject marks and publish printable report cards."
        actions={
          can("exams.manage") && (
            <Button onClick={() => setOpen(true)}>
              <Plus className="mr-2 size-4" /> New exam
            </Button>
          )
        }
      />

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {(exams.data ?? []).map((e) => (
          <Link
            key={e.id}
            to="/exams/$examId"
            params={{ examId: e.id }}
            className="rounded-lg border border-border bg-card p-4 transition hover:border-primary/50 hover:shadow-sm"
          >
            <div className="mb-2 flex items-center gap-2">
              <Badge variant="secondary">{className(e.class_id)}</Badge>
              {e.is_published ? (
                <Badge className="bg-success text-success-foreground">Published</Badge>
              ) : (
                <Badge variant="outline">Draft</Badge>
              )}
            </div>
            <h2 className="font-display text-base font-semibold">{e.name}</h2>
            <p className="text-xs text-muted-foreground">
              {EXAM_TYPES.find((t) => t.value === e.exam_type)?.label ?? e.exam_type} ·{" "}
              {shortDate(e.start_date)}
            </p>
            <p className="mt-3 flex items-center gap-1.5 text-xs text-primary">
              <ClipboardList className="size-3.5" /> Open marks sheet
            </p>
          </Link>
        ))}
        {(exams.data ?? []).length === 0 && (
          <p className="rounded-lg border border-border bg-card px-4 py-12 text-center text-sm text-muted-foreground md:col-span-2 xl:col-span-3">
            {exams.isPending ? "Loading…" : "No exams yet."}
          </p>
        )}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>New exam</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="name">Exam name</Label>
              <Input
                id="name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="First Unit Test 2026"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Type</Label>
              <Select
                value={form.exam_type}
                onValueChange={(v) => setForm({ ...form, exam_type: v })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {EXAM_TYPES.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Class</Label>
              <Select
                value={form.class_id}
                onValueChange={(v) => setForm({ ...form, class_id: v })}
              >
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
            <div className="space-y-1.5">
              <Label htmlFor="start">Starts on</Label>
              <Input
                id="start"
                type="date"
                value={form.start_date}
                onChange={(e) => setForm({ ...form, start_date: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => create.mutate()} disabled={create.isPending}>
              {create.isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
              Create exam
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
