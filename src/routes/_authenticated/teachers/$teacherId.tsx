import { useEffect, useState } from "react";
import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import QRCode from "qrcode";
import { toast } from "sonner";
import { ArrowLeft, Archive, Pencil, Printer, RotateCcw } from "lucide-react";

import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Logo } from "@/components/brand/Logo";
import {
  TeacherForm,
  teacherToForm,
  toTeacherPayload,
  type TeacherFormValues,
} from "@/components/teachers/TeacherForm";
import { supabase } from "@/integrations/supabase/client";
import { settingsQuery, teacherQuery } from "@/lib/queries";
import { signedUrl, uploadTo } from "@/lib/storage";
import { logActivity } from "@/lib/activity";
import { ageFrom, inr, shortDate } from "@/lib/format";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/_authenticated/teachers/$teacherId")({
  component: TeacherDetailPage,
});

const EMPLOYMENT_LABEL: Record<string, string> = {
  active: "Working",
  on_leave: "On leave",
  resigned: "Resigned",
};

function TeacherDetailPage() {
  const { teacherId } = useParams({ from: "/_authenticated/teachers/$teacherId" });
  const { can } = useAuth();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(false);

  const teacher = useQuery(teacherQuery(teacherId));
  const settings = useQuery(settingsQuery());

  const [photo, setPhoto] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    void signedUrl(teacher.data?.photo_url).then((url) => live && setPhoto(url));
    return () => {
      live = false;
    };
  }, [teacher.data?.photo_url]);

  const save = useMutation({
    mutationFn: async ({ values, file }: { values: TeacherFormValues; file: File | null }) => {
      const photo_url = file ? await uploadTo("teacher-photos", file, file.name) : undefined;
      const payload = toTeacherPayload(values);
      const { error } = await supabase
        .from("teachers")
        .update(photo_url ? { ...payload, photo_url } : payload)
        .eq("id", teacherId);
      if (error) throw error;
      await logActivity({
        action: "teacher_updated",
        entityType: "teacher",
        entityId: teacherId,
        entityLabel: values.full_name,
      });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["teacher", teacherId] });
      void queryClient.invalidateQueries({ queryKey: ["teachers"] });
      setEditing(false);
      toast.success("Teacher record updated");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const setStatus = useMutation({
    mutationFn: async (status: "active" | "archived") => {
      const { error } = await supabase.from("teachers").update({ status }).eq("id", teacherId);
      if (error) throw error;
      await logActivity({
        action: status === "archived" ? "teacher_archived" : "teacher_restored",
        entityType: "teacher",
        entityId: teacherId,
        entityLabel: teacher.data?.full_name ?? null,
      });
    },
    onSuccess: (_d, status) => {
      void queryClient.invalidateQueries({ queryKey: ["teacher", teacherId] });
      void queryClient.invalidateQueries({ queryKey: ["teachers"] });
      toast.success(status === "archived" ? "Record archived and kept safe" : "Record restored");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (teacher.isPending) {
    return (
      <AppShell>
        <Skeleton className="h-40" />
      </AppShell>
    );
  }

  const t = teacher.data;
  if (!t) {
    return (
      <AppShell>
        <PageHeader title="Teacher not found" description="This record may have been moved." />
        <Button asChild variant="outline">
          <Link to="/teachers">Back to teachers</Link>
        </Button>
      </AppShell>
    );
  }

  if (editing) {
    return (
      <AppShell>
        <PageHeader eyebrow={t.teacher_code} title={`Edit ${t.full_name}`} />
        <TeacherForm
          initial={teacherToForm(t)}
          photoUrl={photo}
          submitLabel="Save changes"
          submitting={save.isPending}
          onSubmit={(values, file) => save.mutate({ values, file })}
          footer={
            <Button type="button" variant="ghost" onClick={() => setEditing(false)}>
              Cancel
            </Button>
          }
        />
      </AppShell>
    );
  }

  return (
    <AppShell>
      <PageHeader
        eyebrow={t.teacher_code}
        title={t.full_name}
        description={`${t.designation ?? "Teacher"}${t.subject ? ` · ${t.subject}` : ""} · Joined ${shortDate(
          t.joining_date,
        )}`}
        actions={
          <>
            <Button variant="outline" onClick={() => window.print()}>
              <Printer className="mr-2 size-4" /> Print ID card
            </Button>
            {can("teachers.manage") && (
              <>
                <Button variant="outline" onClick={() => setEditing(true)}>
                  <Pencil className="mr-2 size-4" /> Edit
                </Button>
                {t.status === "active" ? (
                  <Button
                    variant="outline"
                    onClick={() => setStatus.mutate("archived")}
                    disabled={setStatus.isPending}
                  >
                    <Archive className="mr-2 size-4" /> Archive
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    onClick={() => setStatus.mutate("active")}
                    disabled={setStatus.isPending}
                  >
                    <RotateCcw className="mr-2 size-4" /> Restore
                  </Button>
                )}
              </>
            )}
            <Button asChild variant="ghost">
              <Link to="/teachers">
                <ArrowLeft className="mr-2 size-4" /> Back
              </Link>
            </Button>
          </>
        }
      />

      {t.status !== "active" && (
        <div className="mb-5 rounded-lg border border-border bg-muted px-4 py-3 text-sm">
          This record is archived and kept for history. Restore it to make the teacher active again.
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
        <div className="space-y-5">
          <DetailCard
            title="Personal"
            rows={[
              ["Date of birth", t.dob ? `${shortDate(t.dob)} (${ageFrom(t.dob)} yrs)` : "—"],
              ["Gender", t.gender ?? "—"],
              ["Father / guardian", t.parent_name ?? "—"],
              ["Address", t.address ?? "—"],
            ]}
          />
          <DetailCard
            title="Contact"
            rows={[
              ["Mobile", t.mobile ?? "—"],
              ["WhatsApp", t.whatsapp_number ?? "—"],
              ["Email", t.email ?? "—"],
            ]}
          />
          <DetailCard
            title="Teaching"
            rows={[
              ["Qualification", t.qualification ?? "—"],
              ["Subject", t.subject ?? "—"],
              ["Specialization", t.specialization ?? "—"],
              ["Experience", t.experience_years ? `${t.experience_years} years` : "—"],
              ["Duty time", t.duty_time ?? "—"],
              ["Working days", t.working_days ?? "—"],
            ]}
          />
          <DetailCard
            title="Salary"
            rows={[
              ["Monthly salary", inr(t.monthly_salary)],
              ["Pay day", t.salary_pay_day ? `Day ${t.salary_pay_day} of the month` : "—"],
              ["Employment", EMPLOYMENT_LABEL[t.employment_status] ?? t.employment_status],
            ]}
          />
        </div>

        <div className="sticky top-20 h-fit space-y-3">
          <TeacherIdCard
            teacher={t}
            photoUrl={photo}
            orgName={settings.data?.org_name ?? "IQRA Public Mission"}
            orgAddress={settings.data?.address ?? null}
            orgMobile={settings.data?.mobile ?? null}
          />
          <p className="text-center text-xs text-muted-foreground">
            Use Print to produce the card at standard ID size.
          </p>
        </div>
      </div>
    </AppShell>
  );
}

function DetailCard({ title, rows }: { title: string; rows: [string, string][] }) {
  return (
    <section className="rounded-lg border border-border bg-card">
      <h2 className="border-b border-border px-4 py-2.5 text-sm font-semibold">{title}</h2>
      <dl className="divide-y divide-border">
        {rows.map(([label, value]) => (
          <div key={label} className="flex gap-4 px-4 py-2.5">
            <dt className="w-40 shrink-0 text-xs text-muted-foreground">{label}</dt>
            <dd className="min-w-0 flex-1 break-words text-sm">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function TeacherIdCard({
  teacher,
  photoUrl,
  orgName,
  orgAddress,
  orgMobile,
}: {
  teacher: {
    teacher_code: string;
    full_name: string;
    designation: string | null;
    subject: string | null;
    mobile: string | null;
  };
  photoUrl: string | null;
  orgName: string;
  orgAddress: string | null;
  orgMobile: string | null;
}) {
  const [qr, setQr] = useState<string | null>(null);
  useEffect(() => {
    void QRCode.toDataURL(teacher.teacher_code, { margin: 0, width: 200 }).then(setQr);
  }, [teacher.teacher_code]);

  return (
    <div id="print-surface" className="rounded-lg border border-border bg-card p-3">
      <div className="overflow-hidden rounded-md border border-border">
        <div className="flex items-center gap-2 bg-primary-deep px-3 py-2 text-primary-foreground">
          <Logo size={28} />
          <div className="min-w-0">
            <p className="truncate font-display text-[0.8rem] font-semibold leading-tight">
              {orgName}
            </p>
            <p className="truncate text-[0.55rem] uppercase tracking-[0.12em] text-primary-foreground/70">
              Staff Identity Card
            </p>
          </div>
        </div>
        <div className="flex gap-3 bg-card p-3">
          <div className="size-20 shrink-0 overflow-hidden rounded border border-border bg-muted">
            {photoUrl ? (
              <img src={photoUrl} alt={teacher.full_name} className="size-full object-cover" />
            ) : (
              <div className="grid size-full place-items-center text-[0.55rem] text-muted-foreground">
                No photo
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1 space-y-1">
            <p className="truncate text-sm font-semibold leading-tight">{teacher.full_name}</p>
            <p className="num text-[0.65rem] text-primary">{teacher.teacher_code}</p>
            <CardRow label="Role" value={teacher.designation ?? "Teacher"} />
            <CardRow label="Subject" value={teacher.subject ?? "—"} />
            <CardRow label="Contact" value={teacher.mobile ?? "—"} />
          </div>
          {qr && <img src={qr} alt="" className="size-14 shrink-0 self-end" />}
        </div>
        <div className="border-t border-border bg-muted px-3 py-1.5">
          <p className="truncate text-[0.55rem] text-muted-foreground">
            {orgAddress ?? "Address not set"} {orgMobile ? `· ${orgMobile}` : ""}
          </p>
        </div>
      </div>
    </div>
  );
}

function CardRow({ label, value }: { label: string; value: string }) {
  return (
    <p className="flex gap-1.5 text-[0.6rem] leading-snug">
      <span className="w-12 shrink-0 uppercase tracking-wider text-muted-foreground">{label}</span>
      <span className="min-w-0 truncate">{value}</span>
    </p>
  );
}
