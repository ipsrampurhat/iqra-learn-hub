import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PhotoCapture } from "./PhotoCapture";
import {
  classesQuery,
  routesQuery,
  sectionsQuery,
  sessionsQuery,
  stopsQuery,
  type StudentRow,
} from "@/lib/queries";
import { inr } from "@/lib/format";

export type StudentFormValues = {
  full_name: string;
  dob: string;
  gender: string;
  admission_date: string;
  session_id: string;
  class_id: string;
  section_id: string;
  roll_no: string;
  father_name: string;
  mother_name: string;
  guardian_name: string;
  guardian_relation: string;
  guardian_mobile: string;
  whatsapp_number: string;
  govt_school_name: string;
  govt_school_id: string;
  govt_school_class: string;
  village: string;
  post_office: string;
  police_station: string;
  district: string;
  pin_code: string;
  full_address: string;
  transport_required: boolean;
  route_id: string;
  bus_number: string;
  pickup_stop_id: string;
  pickup_time: string;
  drop_stop_id: string;
  drop_time: string;
  traveling_fee: string;
  monthly_guide_fee: string;
  extra_guide_fee: string;
  hostel_fee: string;
  other_fee: string;
  discount: string;
  notes: string;
};

const EMPTY: StudentFormValues = {
  full_name: "",
  dob: "",
  gender: "",
  admission_date: new Date().toISOString().slice(0, 10),
  session_id: "",
  class_id: "",
  section_id: "",
  roll_no: "",
  father_name: "",
  mother_name: "",
  guardian_name: "",
  guardian_relation: "father",
  guardian_mobile: "",
  whatsapp_number: "",
  govt_school_name: "",
  govt_school_id: "",
  govt_school_class: "",
  village: "",
  post_office: "",
  police_station: "",
  district: "",
  pin_code: "",
  full_address: "",
  transport_required: false,
  route_id: "",
  bus_number: "",
  pickup_stop_id: "",
  pickup_time: "",
  drop_stop_id: "",
  drop_time: "",
  traveling_fee: "0",
  monthly_guide_fee: "0",
  extra_guide_fee: "0",
  hostel_fee: "0",
  other_fee: "0",
  discount: "0",
  notes: "",
};

export function studentToForm(s: StudentRow): StudentFormValues {
  return {
    ...EMPTY,
    full_name: s.full_name ?? "",
    dob: s.dob ?? "",
    gender: s.gender ?? "",
    admission_date: s.admission_date ?? EMPTY.admission_date,
    session_id: s.session_id ?? "",
    class_id: s.class_id ?? "",
    section_id: s.section_id ?? "",
    roll_no: s.roll_no ?? "",
    father_name: s.father_name ?? "",
    mother_name: s.mother_name ?? "",
    guardian_name: s.guardian_name ?? "",
    guardian_relation: s.guardian_relation ?? "father",
    guardian_mobile: s.guardian_mobile ?? "",
    whatsapp_number: s.whatsapp_number ?? "",
    govt_school_name: s.govt_school_name ?? "",
    govt_school_id: s.govt_school_id ?? "",
    govt_school_class: s.govt_school_class ?? "",
    village: s.village ?? "",
    post_office: s.post_office ?? "",
    police_station: s.police_station ?? "",
    district: s.district ?? "",
    pin_code: s.pin_code ?? "",
    full_address: s.full_address ?? "",
    transport_required: s.transport_required ?? false,
    route_id: s.route_id ?? "",
    bus_number: s.bus_number ?? "",
    pickup_stop_id: s.pickup_stop_id ?? "",
    pickup_time: s.pickup_time?.slice(0, 5) ?? "",
    drop_stop_id: s.drop_stop_id ?? "",
    drop_time: s.drop_time?.slice(0, 5) ?? "",
    traveling_fee: String(s.traveling_fee ?? 0),
    monthly_guide_fee: String(s.monthly_guide_fee ?? 0),
    extra_guide_fee: String(s.extra_guide_fee ?? 0),
    hostel_fee: String(s.hostel_fee ?? 0),
    other_fee: String(s.other_fee ?? 0),
    discount: String(s.discount ?? 0),
    notes: s.notes ?? "",
  };
}

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-lg border border-border bg-card">
      <div className="border-b border-border px-4 py-3">
        <h2 className="text-sm font-semibold">{title}</h2>
        {description && <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>}
      </div>
      <div className="grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-3">{children}</div>
    </section>
  );
}

function Field({
  label,
  htmlFor,
  hint,
  children,
  wide,
}: {
  label: string;
  htmlFor?: string | undefined;
  hint?: string | undefined;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <div className={wide ? "space-y-1.5 sm:col-span-2 lg:col-span-3" : "space-y-1.5"}>
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {hint && <p className="text-[0.7rem] text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function StudentForm({
  initial,
  photoUrl,
  submitLabel,
  submitting,
  onSubmit,
  footer,
}: {
  initial?: StudentFormValues | undefined;
  photoUrl?: string | null | undefined;
  submitLabel: string;
  submitting: boolean;
  onSubmit: (values: StudentFormValues, photo: File | null) => void;
  footer?: ReactNode;
}) {
  const [values, setValues] = useState<StudentFormValues>(initial ?? EMPTY);
  const [photo, setPhoto] = useState<File | null>(null);
  const [errors, setErrors] = useState<Partial<Record<keyof StudentFormValues, string>>>({});

  const classes = useQuery(classesQuery());
  const sections = useQuery(sectionsQuery());
  const sessions = useQuery(sessionsQuery());
  const routes = useQuery(routesQuery());
  const stops = useQuery(stopsQuery());

  const set = <K extends keyof StudentFormValues>(key: K, value: StudentFormValues[K]) =>
    setValues((v) => ({ ...v, [key]: value }));

  // Default to the current session when creating a record.
  useEffect(() => {
    if (initial) return;
    const current = sessions.data?.find((s) => s.is_current);
    if (current) setValues((v) => (v.session_id ? v : { ...v, session_id: current.id }));
  }, [sessions.data, initial]);

  const classSections = useMemo(
    () => (sections.data ?? []).filter((s) => s.class_id === values.class_id),
    [sections.data, values.class_id],
  );
  const routeStops = useMemo(
    () => (stops.data ?? []).filter((s) => s.route_id === values.route_id),
    [stops.data, values.route_id],
  );

  const total =
    ["monthly_guide_fee", "extra_guide_fee", "traveling_fee", "hostel_fee", "other_fee"].reduce(
      (sum, key) => sum + (Number(values[key as keyof StudentFormValues]) || 0),
      0,
    ) - (Number(values.discount) || 0);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const next: Partial<Record<keyof StudentFormValues, string>> = {};
    if (values.full_name.trim().length < 2) next.full_name = "Enter the student's full name.";
    if (!values.class_id) next.class_id = "Choose a class.";
    if (values.guardian_mobile && !/^[0-9+\-\s]{6,15}$/.test(values.guardian_mobile))
      next.guardian_mobile = "Enter a valid contact number.";
    setErrors(next);
    if (Object.keys(next).length) {
      document.querySelector<HTMLElement>("[data-invalid='true']")?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
      return;
    }
    onSubmit(values, photo);
  }

  return (
    <form onSubmit={submit} className="space-y-5 pb-24">
      <Section title="Student identity" description="Name, photograph and date of birth.">
        <div className="sm:col-span-2 lg:col-span-3">
          <PhotoCapture currentUrl={photoUrl} onPick={setPhoto} />
        </div>
        <Field label="Full name *" htmlFor="full_name" hint={errors.full_name}>
          <Input
            id="full_name"
            data-invalid={!!errors.full_name}
            aria-invalid={!!errors.full_name}
            value={values.full_name}
            onChange={(e) => set("full_name", e.target.value)}
            placeholder="e.g. Ayesha Khatoon"
          />
        </Field>
        <Field label="Date of birth" htmlFor="dob">
          <Input id="dob" type="date" value={values.dob} onChange={(e) => set("dob", e.target.value)} />
        </Field>
        <Field label="Gender">
          <Select value={values.gender} onValueChange={(v) => set("gender", v)}>
            <SelectTrigger>
              <SelectValue placeholder="Select" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="female">Female</SelectItem>
              <SelectItem value="male">Male</SelectItem>
              <SelectItem value="other">Other</SelectItem>
            </SelectContent>
          </Select>
        </Field>
      </Section>

      <Section title="Academic placement" description="Session, class, section and roll number.">
        <Field label="Academic session">
          <Select value={values.session_id} onValueChange={(v) => set("session_id", v)}>
            <SelectTrigger>
              <SelectValue placeholder="Select session" />
            </SelectTrigger>
            <SelectContent>
              {(sessions.data ?? []).map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.label}
                  {s.is_current ? " (current)" : ""}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field label="Class *" hint={errors.class_id}>
          <Select
            value={values.class_id}
            onValueChange={(v) => {
              set("class_id", v);
              set("section_id", "");
              const cls = classes.data?.find((c) => c.id === v);
              if (cls && Number(cls.monthly_guide_fee) > 0)
                set("monthly_guide_fee", String(cls.monthly_guide_fee));
            }}
          >
            <SelectTrigger data-invalid={!!errors.class_id} aria-invalid={!!errors.class_id}>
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
        </Field>
        <Field label="Section" hint={classSections.length ? undefined : "No sections for this class."}>
          <Select
            value={values.section_id}
            onValueChange={(v) => set("section_id", v)}
            disabled={!classSections.length}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select section" />
            </SelectTrigger>
            <SelectContent>
              {classSections.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field label="Roll number" htmlFor="roll_no">
          <Input
            id="roll_no"
            value={values.roll_no}
            onChange={(e) => set("roll_no", e.target.value)}
          />
        </Field>
        <Field label="Admission date" htmlFor="admission_date">
          <Input
            id="admission_date"
            type="date"
            value={values.admission_date}
            onChange={(e) => set("admission_date", e.target.value)}
          />
        </Field>
      </Section>

      <Section title="Family & guardian" description="Who the office should contact.">
        <Field label="Father's name" htmlFor="father_name">
          <Input
            id="father_name"
            value={values.father_name}
            onChange={(e) => set("father_name", e.target.value)}
          />
        </Field>
        <Field label="Mother's name" htmlFor="mother_name">
          <Input
            id="mother_name"
            value={values.mother_name}
            onChange={(e) => set("mother_name", e.target.value)}
          />
        </Field>
        <Field label="Guardian name" htmlFor="guardian_name">
          <Input
            id="guardian_name"
            value={values.guardian_name}
            onChange={(e) => set("guardian_name", e.target.value)}
          />
        </Field>
        <Field label="Guardian relation">
          <Select
            value={values.guardian_relation}
            onValueChange={(v) => set("guardian_relation", v)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select" />
            </SelectTrigger>
            <SelectContent>
              {["father", "mother", "brother", "sister", "uncle", "aunt", "grandparent", "other"].map(
                (r) => (
                  <SelectItem key={r} value={r} className="capitalize">
                    {r}
                  </SelectItem>
                ),
              )}
            </SelectContent>
          </Select>
        </Field>
        <Field label="Mobile number" htmlFor="guardian_mobile" hint={errors.guardian_mobile}>
          <Input
            id="guardian_mobile"
            inputMode="tel"
            data-invalid={!!errors.guardian_mobile}
            aria-invalid={!!errors.guardian_mobile}
            value={values.guardian_mobile}
            onChange={(e) => set("guardian_mobile", e.target.value)}
            placeholder="10-digit mobile"
          />
        </Field>
        <Field label="WhatsApp number" htmlFor="whatsapp_number" hint="Used for notices and receipts.">
          <Input
            id="whatsapp_number"
            inputMode="tel"
            value={values.whatsapp_number}
            onChange={(e) => set("whatsapp_number", e.target.value)}
          />
        </Field>
      </Section>

      <Section
        title="Government school details"
        description="For students who also attend a government school."
      >
        <Field label="School name" htmlFor="govt_school_name">
          <Input
            id="govt_school_name"
            value={values.govt_school_name}
            onChange={(e) => set("govt_school_name", e.target.value)}
          />
        </Field>
        <Field label="School student ID" htmlFor="govt_school_id">
          <Input
            id="govt_school_id"
            value={values.govt_school_id}
            onChange={(e) => set("govt_school_id", e.target.value)}
          />
        </Field>
        <Field label="Class there" htmlFor="govt_school_class">
          <Input
            id="govt_school_class"
            value={values.govt_school_class}
            onChange={(e) => set("govt_school_class", e.target.value)}
          />
        </Field>
      </Section>

      <Section title="Address" description="Village, post office, police station and district.">
        <Field label="Village / Mohalla" htmlFor="village">
          <Input id="village" value={values.village} onChange={(e) => set("village", e.target.value)} />
        </Field>
        <Field label="Post office" htmlFor="post_office">
          <Input
            id="post_office"
            value={values.post_office}
            onChange={(e) => set("post_office", e.target.value)}
          />
        </Field>
        <Field label="Police station" htmlFor="police_station">
          <Input
            id="police_station"
            value={values.police_station}
            onChange={(e) => set("police_station", e.target.value)}
          />
        </Field>
        <Field label="District" htmlFor="district">
          <Input
            id="district"
            value={values.district}
            onChange={(e) => set("district", e.target.value)}
          />
        </Field>
        <Field label="PIN code" htmlFor="pin_code">
          <Input
            id="pin_code"
            inputMode="numeric"
            maxLength={6}
            value={values.pin_code}
            onChange={(e) => set("pin_code", e.target.value)}
          />
        </Field>
        <Field label="Full address" htmlFor="full_address" wide>
          <Textarea
            id="full_address"
            rows={2}
            value={values.full_address}
            onChange={(e) => set("full_address", e.target.value)}
            placeholder="House, landmark, any extra directions"
          />
        </Field>
      </Section>

      <Section title="Transport" description="Route, bus and pickup or drop points.">
        <div className="flex items-center justify-between gap-4 rounded-md border border-border bg-muted/40 px-3 py-2.5 sm:col-span-2 lg:col-span-3">
          <div>
            <p className="text-sm font-medium">Uses school transport</p>
            <p className="text-xs text-muted-foreground">
              Turn on to assign a route and add the travelling fee.
            </p>
          </div>
          <Switch
            checked={values.transport_required}
            onCheckedChange={(checked) => {
              set("transport_required", checked);
              if (!checked) {
                setValues((v) => ({
                  ...v,
                  route_id: "",
                  bus_number: "",
                  pickup_stop_id: "",
                  drop_stop_id: "",
                  pickup_time: "",
                  drop_time: "",
                  traveling_fee: "0",
                }));
              }
            }}
          />
        </div>

        {values.transport_required && (
          <>
            <Field label="Route">
              <Select
                value={values.route_id}
                onValueChange={(v) => {
                  const route = routes.data?.find((r) => r.id === v);
                  setValues((prev) => ({
                    ...prev,
                    route_id: v,
                    pickup_stop_id: "",
                    drop_stop_id: "",
                    bus_number: route?.bus_number ?? prev.bus_number,
                    traveling_fee: route ? String(route.traveling_fee) : prev.traveling_fee,
                  }));
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select route" />
                </SelectTrigger>
                <SelectContent>
                  {(routes.data ?? [])
                    .filter((r) => r.is_active)
                    .map((r) => (
                      <SelectItem key={r.id} value={r.id}>
                        {r.route_number} · {r.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Bus number" htmlFor="bus_number">
              <Input
                id="bus_number"
                value={values.bus_number}
                onChange={(e) => set("bus_number", e.target.value)}
              />
            </Field>
            <Field label="Travelling fee (monthly)" htmlFor="traveling_fee">
              <Input
                id="traveling_fee"
                inputMode="decimal"
                value={values.traveling_fee}
                onChange={(e) => set("traveling_fee", e.target.value)}
              />
            </Field>
            <Field label="Pickup point">
              <Select
                value={values.pickup_stop_id}
                onValueChange={(v) => {
                  const stop = routeStops.find((s) => s.id === v);
                  setValues((prev) => ({
                    ...prev,
                    pickup_stop_id: v,
                    pickup_time: stop?.pickup_time?.slice(0, 5) ?? prev.pickup_time,
                  }));
                }}
                disabled={!routeStops.length}
              >
                <SelectTrigger>
                  <SelectValue placeholder={routeStops.length ? "Select stop" : "No stops on route"} />
                </SelectTrigger>
                <SelectContent>
                  {routeStops.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Pickup time" htmlFor="pickup_time">
              <Input
                id="pickup_time"
                type="time"
                value={values.pickup_time}
                onChange={(e) => set("pickup_time", e.target.value)}
              />
            </Field>
            <Field label="Drop point">
              <Select
                value={values.drop_stop_id}
                onValueChange={(v) => {
                  const stop = routeStops.find((s) => s.id === v);
                  setValues((prev) => ({
                    ...prev,
                    drop_stop_id: v,
                    drop_time: stop?.drop_time?.slice(0, 5) ?? prev.drop_time,
                  }));
                }}
                disabled={!routeStops.length}
              >
                <SelectTrigger>
                  <SelectValue placeholder={routeStops.length ? "Select stop" : "No stops on route"} />
                </SelectTrigger>
                <SelectContent>
                  {routeStops.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Drop time" htmlFor="drop_time">
              <Input
                id="drop_time"
                type="time"
                value={values.drop_time}
                onChange={(e) => set("drop_time", e.target.value)}
              />
            </Field>
          </>
        )}
      </Section>

      <Section title="Monthly fee structure" description="Applied every month until changed.">
        <Field label="Monthly guide fee" htmlFor="monthly_guide_fee">
          <Input
            id="monthly_guide_fee"
            inputMode="decimal"
            value={values.monthly_guide_fee}
            onChange={(e) => set("monthly_guide_fee", e.target.value)}
          />
        </Field>
        <Field label="Extra guide fee" htmlFor="extra_guide_fee">
          <Input
            id="extra_guide_fee"
            inputMode="decimal"
            value={values.extra_guide_fee}
            onChange={(e) => set("extra_guide_fee", e.target.value)}
          />
        </Field>
        <Field label="Hostel fee" htmlFor="hostel_fee">
          <Input
            id="hostel_fee"
            inputMode="decimal"
            value={values.hostel_fee}
            onChange={(e) => set("hostel_fee", e.target.value)}
          />
        </Field>
        <Field label="Other charges" htmlFor="other_fee">
          <Input
            id="other_fee"
            inputMode="decimal"
            value={values.other_fee}
            onChange={(e) => set("other_fee", e.target.value)}
          />
        </Field>
        <Field label="Discount / concession" htmlFor="discount">
          <Input
            id="discount"
            inputMode="decimal"
            value={values.discount}
            onChange={(e) => set("discount", e.target.value)}
          />
        </Field>
        <div className="flex items-end">
          <div className="w-full rounded-md border border-gold/40 bg-gold-soft px-3 py-2">
            <p className="label-caps text-gold-foreground/70">Payable each month</p>
            <p className="num text-lg font-semibold text-gold-foreground">{inr(total)}</p>
          </div>
        </div>
        <Field label="Office notes" htmlFor="notes" wide>
          <Textarea
            id="notes"
            rows={2}
            value={values.notes}
            onChange={(e) => set("notes", e.target.value)}
            placeholder="Anything the office should remember about this student"
          />
        </Field>
      </Section>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-card/95 px-4 py-3 backdrop-blur lg:pl-72">
        <div className="mx-auto flex max-w-6xl items-center justify-end gap-2">
          {footer}
          <Button type="submit" disabled={submitting}>
            {submitting && <Loader2 className="mr-2 size-4 animate-spin" />}
            {submitLabel}
          </Button>
        </div>
      </div>
    </form>
  );
}
