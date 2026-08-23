import { useEffect, useState } from "react";
import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import QRCode from "qrcode";
import { toast } from "sonner";
import { ArrowLeft, Printer, Pencil, Archive, RotateCcw } from "lucide-react";

import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Logo } from "@/components/brand/Logo";
import { StudentForm, studentToForm, type StudentFormValues } from "@/components/students/StudentForm";
import { supabase } from "@/integrations/supabase/client";
import { classesQuery, sectionsQuery, settingsQuery, studentQuery } from "@/lib/queries";
import { monthlyTotal, toStudentPayload } from "@/lib/students";
import { signedUrl, uploadTo } from "@/lib/storage";
import { logActivity } from "@/lib/activity";
import { ageFrom, inr, shortDate, timeLabel } from "@/lib/format";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/_authenticated/students/$studentId")({
  component: StudentDetailPage,
});

function StudentDetailPage() {
  const { studentId } = useParams({ from: "/_authenticated/students/$studentId" });
  const { can } = useAuth();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(false);

  const student = useQuery(studentQuery(studentId));
  const classes = useQuery(classesQuery());
  const sections = useQuery(sectionsQuery());
  const settings = useQuery(settingsQuery());

  const [photo, setPhoto] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    void signedUrl(student.data?.photo_url).then((url) => live && setPhoto(url));
    return () => {
      live = false;
    };
  }, [student.data?.photo_url]);

  const save = useMutation({
    mutationFn: async ({ values, file }: { values: StudentFormValues; file: File | null }) => {
      const photo_url = file ? await uploadTo("student-photos", file, file.name) : undefined;
      const payload = toStudentPayload(values);
      const { error } = await supabase
        .from("students")
        .update(photo_url ? { ...payload, photo_url } : payload)
        .eq("id", studentId);
      if (error) throw error;
      await logActivity({
        action: "student_updated",
        entityType: "student",
        entityId: studentId,
        entityLabel: values.full_name,
      });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["student", studentId] });
      void queryClient.invalidateQueries({ queryKey: ["students"] });
      setEditing(false);
      toast.success("Student record updated");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const setStatus = useMutation({
    mutationFn: async (status: "active" | "archived") => {
      const { error } = await supabase
        .from("students")
        .update({ status, archived_at: status === "archived" ? new Date().toISOString() : null })
        .eq("id", studentId);
      if (error) throw error;
      await logActivity({
        action: status === "archived" ? "student_archived" : "student_restored",
        entityType: "student",
        entityId: studentId,
        entityLabel: student.data?.full_name ?? null,
      });
    },
    onSuccess: (_d, status) => {
      void queryClient.invalidateQueries({ queryKey: ["student", studentId] });
      void queryClient.invalidateQueries({ queryKey: ["students"] });
      toast.success(status === "archived" ? "Record archived and kept safe" : "Record restored");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (student.isPending) {
    return (
      <AppShell>
        <Skeleton className="h-40" />
      </AppShell>
    );
  }

  const s = student.data;
  if (!s) {
    return (
      <AppShell>
        <PageHeader title="Student not found" description="This record may have been moved." />
        <Button asChild variant="outline">
          <Link to="/students">Back to students</Link>
        </Button>
      </AppShell>
    );
  }

  const className = classes.data?.find((c) => c.id === s.class_id)?.name ?? "Unassigned";
  const sectionName = sections.data?.find((x) => x.id === s.section_id)?.name ?? null;

  if (editing) {
    return (
      <AppShell>
        <PageHeader
          eyebrow={s.student_code}
          title={`Edit ${s.full_name}`}
          description="Changes are recorded in the activity trail."
        />
        <StudentForm
          initial={studentToForm(s)}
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
        eyebrow={s.student_code}
        title={s.full_name}
        description={`${className}${sectionName ? ` · Section ${sectionName}` : ""}${
          s.roll_no ? ` · Roll ${s.roll_no}` : ""
        } · Admitted ${shortDate(s.admission_date)}`}
        actions={
          <>
            <Button variant="outline" onClick={() => window.print()}>
              <Printer className="mr-2 size-4" /> Print ID card
            </Button>
            {can("students.manage") && (
              <>
                <Button variant="outline" onClick={() => setEditing(true)}>
                  <Pencil className="mr-2 size-4" /> Edit
                </Button>
                {s.status === "active" ? (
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
              <Link to="/students">
                <ArrowLeft className="mr-2 size-4" /> Back
              </Link>
            </Button>
          </>
        }
      />

      {s.status !== "active" && (
        <div className="mb-5 rounded-lg border border-border bg-muted px-4 py-3 text-sm">
          This record is archived and kept for history. Restore it to make the student active again.
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
        <div className="space-y-5">
          <DetailCard
            title="Student & family"
            rows={[
              ["Date of birth", s.dob ? `${shortDate(s.dob)} (${ageFrom(s.dob)} yrs)` : "—"],
              ["Gender", s.gender ?? "—"],
              ["Father", s.father_name ?? "—"],
              ["Mother", s.mother_name ?? "—"],
              ["Guardian", s.guardian_name ? `${s.guardian_name} (${s.guardian_relation ?? "—"})` : "—"],
              ["Mobile", s.guardian_mobile ?? "—"],
              ["WhatsApp", s.whatsapp_number ?? "—"],
            ]}
          />
          <DetailCard
            title="Address"
            rows={[
              ["Village", s.village ?? "—"],
              ["Post office", s.post_office ?? "—"],
              ["Police station", s.police_station ?? "—"],
              ["District", s.district ?? "—"],
              ["PIN code", s.pin_code ?? "—"],
              ["Details", s.full_address ?? "—"],
            ]}
          />
          <DetailCard
            title="Government school"
            rows={[
              ["School", s.govt_school_name ?? "—"],
              ["Student ID", s.govt_school_id ?? "—"],
              ["Class", s.govt_school_class ?? "—"],
            ]}
          />
          <DetailCard
            title="Transport"
            rows={
              s.transport_required
                ? [
                    ["Bus", s.bus_number ?? "—"],
                    ["Pickup time", timeLabel(s.pickup_time)],
                    ["Drop time", timeLabel(s.drop_time)],
                    ["Travelling fee", inr(s.traveling_fee)],
                  ]
                : [["Transport", "Not used"]]
            }
          />
          <DetailCard
            title="Monthly fees"
            rows={[
              ["Guide fee", inr(s.monthly_guide_fee)],
              ["Extra guide fee", inr(s.extra_guide_fee)],
              ["Travelling", inr(s.traveling_fee)],
              ["Hostel", inr(s.hostel_fee)],
              ["Other", inr(s.other_fee)],
              ["Discount", `− ${inr(s.discount)}`],
              ["Payable each month", inr(monthlyTotal(s))],
            ]}
          />
          {s.notes && (
            <DetailCard title="Office notes" rows={[["Note", s.notes]]} />
          )}
        </div>

        <div>
          <div className="sticky top-20 space-y-3">
            <IdCard
              student={s}
              className={className}
              sectionName={sectionName}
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

function IdCard({
  student,
  className,
  sectionName,
  photoUrl,
  orgName,
  orgAddress,
  orgMobile,
}: {
  student: {
    student_code: string;
    full_name: string;
    father_name: string | null;
    guardian_mobile: string | null;
    dob: string | null;
    village: string | null;
    bus_number: string | null;
  };
  className: string;
  sectionName: string | null;
  photoUrl: string | null;
  orgName: string;
  orgAddress: string | null;
  orgMobile: string | null;
}) {
  const [qr, setQr] = useState<string | null>(null);
  useEffect(() => {
    void QRCode.toDataURL(student.student_code, { margin: 0, width: 200 }).then(setQr);
  }, [student.student_code]);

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
              Student Identity Card
            </p>
          </div>
        </div>
        <div className="flex gap-3 bg-card p-3">
          <div className="size-20 shrink-0 overflow-hidden rounded border border-border bg-muted">
            {photoUrl ? (
              <img src={photoUrl} alt={student.full_name} className="size-full object-cover" />
            ) : (
              <div className="grid size-full place-items-center text-[0.55rem] text-muted-foreground">
                No photo
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1 space-y-1">
            <p className="truncate text-sm font-semibold leading-tight">{student.full_name}</p>
            <p className="num text-[0.65rem] text-primary">{student.student_code}</p>
            <CardRow label="Class" value={`${className}${sectionName ? ` · ${sectionName}` : ""}`} />
            <CardRow label="Father" value={student.father_name ?? "—"} />
            <CardRow label="Contact" value={student.guardian_mobile ?? "—"} />
            {student.bus_number && <CardRow label="Bus" value={student.bus_number} />}
          </div>
          {qr && <img src={qr} alt="" className="size-14 shrink-0 self-end" />}
        </div>
        <div className="border-t border-border bg-muted px-3 py-1.5">
          <p className="truncate text-[0.55rem] text-muted-foreground">
            {orgAddress ?? "Address not set"} {orgMobile ? `· ${orgMobile}` : ""}
          </p>
        </div>
      </div>
      <Badge variant="outline" className="mt-3 w-full justify-center border-gold/40 bg-gold-soft text-gold-foreground">
        ID card preview
      </Badge>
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
