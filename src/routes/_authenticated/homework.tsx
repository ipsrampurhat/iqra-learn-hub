import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Loader2, Plus, Trash2 } from "lucide-react";

import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { classesQuery, homeworkQuery, sectionsQuery } from "@/lib/queries";
import { logActivity } from "@/lib/activity";
import { shortDate } from "@/lib/format";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/_authenticated/homework")({
  component: HomeworkPage,
});

const today = () => new Date().toISOString().slice(0, 10);

function HomeworkPage() {
  const { can, profile } = useAuth();
  const queryClient = useQueryClient();
  const [classFilter, setClassFilter] = useState("all");
  const [open, setOpen] = useState(false);

  const classes = useQuery(classesQuery());
  const sections = useQuery(sectionsQuery());
  const homework = useQuery(homeworkQuery());

  const [form, setForm] = useState({
    class_id: "",
    section_id: "",
    subject: "",
    title: "",
    details: "",
    given_date: today(),
    due_date: "",
  });

  const rows = useMemo(
    () =>
      (homework.data ?? []).filter((h) => classFilter === "all" || h.class_id === classFilter),
    [homework.data, classFilter],
  );

  const className = (id: string | null) =>
    classes.data?.find((c) => c.id === id)?.name ?? "All classes";
  const sectionName = (id: string | null) =>
    sections.data?.find((s) => s.id === id)?.name ?? null;

  const create = useMutation({
    mutationFn: async () => {
      if (!form.subject.trim() || !form.title.trim())
        throw new Error("Subject and work title are needed");
      const { error } = await supabase.from("homework").insert({
        class_id: form.class_id || null,
        section_id: form.section_id || null,
        subject: form.subject.trim(),
        title: form.title.trim(),
        details: form.details.trim() || null,
        given_date: form.given_date,
        due_date: form.due_date || null,
        assigned_by_name: profile?.full_name ?? null,
      });
      if (error) throw error;
      await logActivity({
        action: "homework_added",
        entityType: "homework",
        entityLabel: `${form.subject.trim()} — ${form.title.trim()}`,
      });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["homework"] });
      setOpen(false);
      setForm({ ...form, subject: "", title: "", details: "", due_date: "" });
      toast.success("Homework published to families");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("homework").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["homework"] });
      toast.success("Homework removed");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const classSections = (sections.data ?? []).filter((s) => s.class_id === form.class_id);

  return (
    <AppShell>
      <PageHeader
        eyebrow="Operations"
        title="Homework"
        description="Post daily work for a class. Families see it instantly in their portal."
        actions={
          can("homework.manage") && (
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 size-4" /> Add homework
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>Add homework</DialogTitle>
                </DialogHeader>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label>Class</Label>
                    <Select
                      value={form.class_id}
                      onValueChange={(v) => setForm({ ...form, class_id: v, section_id: "" })}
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
                    <Label>Section (optional)</Label>
                    <Select
                      value={form.section_id}
                      onValueChange={(v) => setForm({ ...form, section_id: v })}
                      disabled={classSections.length === 0}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="All sections" />
                      </SelectTrigger>
                      <SelectContent>
                        {classSections.map((s) => (
                          <SelectItem key={s.id} value={s.id}>
                            {s.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="subject">Subject</Label>
                    <Input
                      id="subject"
                      value={form.subject}
                      onChange={(e) => setForm({ ...form, subject: e.target.value })}
                      placeholder="Mathematics"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="title">Work</Label>
                    <Input
                      id="title"
                      value={form.title}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                      placeholder="Exercise 4, sums 1–10"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="given">Given on</Label>
                    <Input
                      id="given"
                      type="date"
                      value={form.given_date}
                      onChange={(e) => setForm({ ...form, given_date: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="due">Submit by</Label>
                    <Input
                      id="due"
                      type="date"
                      value={form.due_date}
                      onChange={(e) => setForm({ ...form, due_date: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5 sm:col-span-2">
                    <Label htmlFor="details">Instructions</Label>
                    <Textarea
                      id="details"
                      rows={3}
                      value={form.details}
                      onChange={(e) => setForm({ ...form, details: e.target.value })}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="ghost" onClick={() => setOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={() => create.mutate()} disabled={create.isPending}>
                    {create.isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
                    Publish
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )
        }
      />

      <div className="mb-4 sm:max-w-xs">
        <Select value={classFilter} onValueChange={setClassFilter}>
          <SelectTrigger>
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
      </div>

      <ul className="space-y-3">
        {rows.map((h) => (
          <li key={h.id} className="rounded-lg border border-border bg-card p-4">
            <div className="flex flex-wrap items-start gap-3">
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <Badge variant="secondary">{className(h.class_id)}</Badge>
                  {sectionName(h.section_id) && (
                    <Badge variant="outline">Section {sectionName(h.section_id)}</Badge>
                  )}
                  <span className="text-xs text-muted-foreground">{h.subject}</span>
                </div>
                <p className="font-medium">{h.title}</p>
                {h.details && (
                  <p className="mt-1 whitespace-pre-wrap text-sm text-muted-foreground">
                    {h.details}
                  </p>
                )}
                <p className="mt-2 text-xs text-muted-foreground">
                  Given {shortDate(h.given_date)}
                  {h.due_date ? ` · Submit by ${shortDate(h.due_date)}` : ""}
                  {h.assigned_by_name ? ` · ${h.assigned_by_name}` : ""}
                </p>
              </div>
              {can("homework.manage") && (
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => remove.mutate(h.id)}
                  aria-label="Remove homework"
                >
                  <Trash2 className="size-4" />
                </Button>
              )}
            </div>
          </li>
        ))}
        {rows.length === 0 && (
          <li className="rounded-lg border border-border bg-card px-4 py-12 text-center text-sm text-muted-foreground">
            {homework.isPending ? "Loading…" : "No homework posted yet."}
          </li>
        )}
      </ul>
    </AppShell>
  );
}
