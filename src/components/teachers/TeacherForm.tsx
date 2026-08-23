import { useState, type ReactNode } from "react";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PhotoCapture } from "@/components/students/PhotoCapture";
import type { TeacherRow } from "@/lib/queries";

export type TeacherFormValues = {
  full_name: string;
  dob: string;
  gender: string;
  parent_name: string;
  mobile: string;
  whatsapp_number: string;
  email: string;
  address: string;
  qualification: string;
  subject: string;
  specialization: string;
  experience_years: string;
  designation: string;
  joining_date: string;
  duty_time: string;
  working_days: string;
  employment_status: string;
  monthly_salary: string;
  salary_pay_day: string;
};

const EMPTY: TeacherFormValues = {
  full_name: "",
  dob: "",
  gender: "",
  parent_name: "",
  mobile: "",
  whatsapp_number: "",
  email: "",
  address: "",
  qualification: "",
  subject: "",
  specialization: "",
  experience_years: "",
  designation: "Teacher",
  joining_date: new Date().toISOString().slice(0, 10),
  duty_time: "",
  working_days: "Monday to Saturday",
  employment_status: "active",
  monthly_salary: "",
  salary_pay_day: "",
};

export function teacherToForm(t: TeacherRow): TeacherFormValues {
  return {
    full_name: t.full_name,
    dob: t.dob ?? "",
    gender: t.gender ?? "",
    parent_name: t.parent_name ?? "",
    mobile: t.mobile ?? "",
    whatsapp_number: t.whatsapp_number ?? "",
    email: t.email ?? "",
    address: t.address ?? "",
    qualification: t.qualification ?? "",
    subject: t.subject ?? "",
    specialization: t.specialization ?? "",
    experience_years: t.experience_years === null ? "" : String(t.experience_years),
    designation: t.designation ?? "",
    joining_date: t.joining_date ?? "",
    duty_time: t.duty_time ?? "",
    working_days: t.working_days ?? "",
    employment_status: t.employment_status,
    monthly_salary: String(t.monthly_salary ?? 0),
    salary_pay_day: t.salary_pay_day === null ? "" : String(t.salary_pay_day),
  };
}

const text = (v: string) => (v.trim() === "" ? null : v.trim());

export function toTeacherPayload(v: TeacherFormValues) {
  return {
    full_name: v.full_name.trim(),
    dob: text(v.dob),
    gender: text(v.gender),
    parent_name: text(v.parent_name),
    mobile: text(v.mobile),
    whatsapp_number: text(v.whatsapp_number),
    email: text(v.email),
    address: text(v.address),
    qualification: text(v.qualification),
    subject: text(v.subject),
    specialization: text(v.specialization),
    experience_years: v.experience_years === "" ? null : Number(v.experience_years),
    designation: text(v.designation),
    joining_date: text(v.joining_date),
    duty_time: text(v.duty_time),
    working_days: text(v.working_days),
    employment_status: v.employment_status,
    monthly_salary: v.monthly_salary === "" ? 0 : Number(v.monthly_salary),
    salary_pay_day: v.salary_pay_day === "" ? null : Number(v.salary_pay_day),
  };
}

type Props = {
  initial?: TeacherFormValues | undefined;
  photoUrl?: string | null | undefined;
  submitLabel: string;
  submitting?: boolean | undefined;
  onSubmit: (values: TeacherFormValues, photo: File | null) => void;
  footer?: ReactNode | undefined;
};

export function TeacherForm({
  initial,
  photoUrl,
  submitLabel,
  submitting,
  onSubmit,
  footer,
}: Props) {
  const [v, setV] = useState<TeacherFormValues>(initial ?? EMPTY);
  const [photo, setPhoto] = useState<File | null>(null);
  const set = (patch: Partial<TeacherFormValues>) => setV((prev) => ({ ...prev, ...patch }));

  return (
    <form
      className="space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(v, photo);
      }}
    >
      <Section title="Teacher & photograph">
        <div className="sm:col-span-2">
          <PhotoCapture currentUrl={photoUrl} onPick={setPhoto} />
        </div>
        <Field label="Full name" required>
          <Input
            required
            value={v.full_name}
            onChange={(e) => set({ full_name: e.target.value })}
            placeholder="e.g. Mohd Imran"
          />
        </Field>
        <Field label="Date of birth">
          <Input type="date" value={v.dob} onChange={(e) => set({ dob: e.target.value })} />
        </Field>
        <Field label="Gender">
          <Select value={v.gender} onValueChange={(gender) => set({ gender })}>
            <SelectTrigger>
              <SelectValue placeholder="Select" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="male">Male</SelectItem>
              <SelectItem value="female">Female</SelectItem>
              <SelectItem value="other">Other</SelectItem>
            </SelectContent>
          </Select>
        </Field>
        <Field label="Father / guardian name">
          <Input value={v.parent_name} onChange={(e) => set({ parent_name: e.target.value })} />
        </Field>
      </Section>

      <Section title="Contact">
        <Field label="Mobile">
          <Input value={v.mobile} onChange={(e) => set({ mobile: e.target.value })} inputMode="tel" />
        </Field>
        <Field label="WhatsApp">
          <Input
            value={v.whatsapp_number}
            onChange={(e) => set({ whatsapp_number: e.target.value })}
            inputMode="tel"
          />
        </Field>
        <Field label="Email">
          <Input type="email" value={v.email} onChange={(e) => set({ email: e.target.value })} />
        </Field>
        <Field label="Address" full>
          <Textarea rows={2} value={v.address} onChange={(e) => set({ address: e.target.value })} />
        </Field>
      </Section>

      <Section title="Teaching details">
        <Field label="Qualification">
          <Input
            value={v.qualification}
            onChange={(e) => set({ qualification: e.target.value })}
            placeholder="e.g. B.A., B.Ed."
          />
        </Field>
        <Field label="Main subject">
          <Input value={v.subject} onChange={(e) => set({ subject: e.target.value })} />
        </Field>
        <Field label="Specialization">
          <Input
            value={v.specialization}
            onChange={(e) => set({ specialization: e.target.value })}
          />
        </Field>
        <Field label="Experience (years)">
          <Input
            inputMode="decimal"
            value={v.experience_years}
            onChange={(e) => set({ experience_years: e.target.value })}
          />
        </Field>
        <Field label="Designation">
          <Input value={v.designation} onChange={(e) => set({ designation: e.target.value })} />
        </Field>
        <Field label="Joining date">
          <Input
            type="date"
            value={v.joining_date}
            onChange={(e) => set({ joining_date: e.target.value })}
          />
        </Field>
        <Field label="Duty time">
          <Input
            value={v.duty_time}
            onChange={(e) => set({ duty_time: e.target.value })}
            placeholder="e.g. 7:00 AM – 11:00 AM"
          />
        </Field>
        <Field label="Working days">
          <Input value={v.working_days} onChange={(e) => set({ working_days: e.target.value })} />
        </Field>
      </Section>

      <Section title="Salary & status">
        <Field label="Monthly salary">
          <Input
            inputMode="decimal"
            value={v.monthly_salary}
            onChange={(e) => set({ monthly_salary: e.target.value })}
          />
        </Field>
        <Field label="Salary pay day">
          <Input
            inputMode="numeric"
            value={v.salary_pay_day}
            onChange={(e) => set({ salary_pay_day: e.target.value })}
            placeholder="e.g. 7"
          />
        </Field>
        <Field label="Employment status">
          <Select
            value={v.employment_status}
            onValueChange={(employment_status) => set({ employment_status })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="active">Working</SelectItem>
              <SelectItem value="on_leave">On leave</SelectItem>
              <SelectItem value="resigned">Resigned</SelectItem>
            </SelectContent>
          </Select>
        </Field>
      </Section>

      <div className="flex flex-wrap items-center gap-2">
        <Button type="submit" disabled={submitting}>
          {submitting && <Loader2 className="mr-2 size-4 animate-spin" />}
          {submitLabel}
        </Button>
        {footer}
      </div>
    </form>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-lg border border-border bg-card">
      <h2 className="border-b border-border px-4 py-2.5 text-sm font-semibold">{title}</h2>
      <div className="grid gap-4 p-4 sm:grid-cols-2">{children}</div>
    </section>
  );
}

function Field({
  label,
  children,
  required,
  full,
}: {
  label: string;
  children: ReactNode;
  required?: boolean;
  full?: boolean;
}) {
  return (
    <div className={`space-y-1.5 ${full ? "sm:col-span-2" : ""}`}>
      <Label>
        {label}
        {required && <span className="text-destructive"> *</span>}
      </Label>
      {children}
    </div>
  );
}
