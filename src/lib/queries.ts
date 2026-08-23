import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type ClassRow = {
  id: string;
  name: string;
  sort_order: number;
  is_active: boolean;
  monthly_guide_fee: number;
};
export type SectionRow = { id: string; class_id: string; name: string };
export type SessionRow = { id: string; label: string; start_year: number; is_current: boolean };
export type RouteRow = {
  id: string;
  route_number: string;
  name: string;
  bus_number: string | null;
  driver_name: string | null;
  driver_mobile: string | null;
  pickup_time: string | null;
  arrival_time: string | null;
  traveling_fee: number;
  is_active: boolean;
};
export type StopRow = {
  id: string;
  route_id: string;
  name: string;
  pickup_time: string | null;
  drop_time: string | null;
  sort_order: number;
};
export type OrgSettings = {
  id: boolean;
  org_name: string;
  tagline: string;
  logo_url: string | null;
  address: string | null;
  mobile: string | null;
  whatsapp: string | null;
  email: string | null;
  current_session_id: string | null;
  fee_due_day: number;
  late_fee_per_day: number;
};

export type StudentRow = {
  id: string;
  student_code: string;
  full_name: string;
  dob: string | null;
  gender: string | null;
  session_id: string | null;
  class_id: string | null;
  section_id: string | null;
  roll_no: string | null;
  admission_date: string;
  photo_url: string | null;
  father_name: string | null;
  mother_name: string | null;
  guardian_name: string | null;
  guardian_relation: string | null;
  guardian_mobile: string | null;
  whatsapp_number: string | null;
  govt_school_name: string | null;
  govt_school_id: string | null;
  govt_school_class: string | null;
  village: string | null;
  post_office: string | null;
  police_station: string | null;
  district: string | null;
  pin_code: string | null;
  full_address: string | null;
  transport_required: boolean;
  route_id: string | null;
  bus_number: string | null;
  pickup_stop_id: string | null;
  pickup_time: string | null;
  drop_stop_id: string | null;
  drop_time: string | null;
  traveling_fee: number;
  monthly_guide_fee: number;
  extra_guide_fee: number;
  hostel_fee: number;
  other_fee: number;
  discount: number;
  status: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

const STUDENT_COLUMNS = "*";

export const classesQuery = () =>
  queryOptions({
    queryKey: ["classes"],
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("classes")
        .select("id, name, sort_order, is_active, monthly_guide_fee")
        .order("sort_order");
      if (error) throw error;
      return (data ?? []) as ClassRow[];
    },
  });

export const sectionsQuery = () =>
  queryOptions({
    queryKey: ["sections"],
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("sections")
        .select("id, class_id, name")
        .order("name");
      if (error) throw error;
      return (data ?? []) as SectionRow[];
    },
  });

export const sessionsQuery = () =>
  queryOptions({
    queryKey: ["academic_sessions"],
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("academic_sessions")
        .select("id, label, start_year, is_current")
        .order("start_year", { ascending: false });
      if (error) throw error;
      return (data ?? []) as SessionRow[];
    },
  });

export const routesQuery = () =>
  queryOptions({
    queryKey: ["transport_routes"],
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("transport_routes")
        .select(
          "id, route_number, name, bus_number, driver_name, driver_mobile, pickup_time, arrival_time, traveling_fee, is_active",
        )
        .order("route_number");
      if (error) throw error;
      return (data ?? []) as RouteRow[];
    },
  });

export const stopsQuery = () =>
  queryOptions({
    queryKey: ["transport_stops"],
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("transport_stops")
        .select("id, route_id, name, pickup_time, drop_time, sort_order")
        .order("sort_order");
      if (error) throw error;
      return (data ?? []) as StopRow[];
    },
  });

export const settingsQuery = () =>
  queryOptions({
    queryKey: ["org_settings"],
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const { data, error } = await supabase.from("org_settings").select("*").maybeSingle();
      if (error) throw error;
      return (data ?? null) as OrgSettings | null;
    },
  });

export const studentsQuery = () =>
  queryOptions({
    queryKey: ["students"],
    staleTime: 30_000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("students")
        .select(STUDENT_COLUMNS)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as unknown as StudentRow[];
    },
  });

export const studentQuery = (id: string) =>
  queryOptions({
    queryKey: ["student", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("students")
        .select(STUDENT_COLUMNS)
        .eq("id", id)
        .maybeSingle();
      if (error) throw error;
      return (data ?? null) as unknown as StudentRow | null;
    },
  });

export const studentHistoryQuery = (id: string) =>
  queryOptions({
    queryKey: ["student_history", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("student_class_history")
        .select("*")
        .eq("student_id", id)
        .order("effective_date", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

export const studentDocumentsQuery = (id: string) =>
  queryOptions({
    queryKey: ["student_documents", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("student_documents")
        .select("*")
        .eq("student_id", id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

export const activityQuery = (entityId?: string) =>
  queryOptions({
    queryKey: ["activity", entityId ?? "all"],
    queryFn: async () => {
      let q = supabase
        .from("activity_log")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(entityId ? 30 : 200);
      if (entityId) q = q.eq("entity_id", entityId);
      const { data, error } = await q;
      if (error) throw error;
      return data ?? [];
    },
  });

export const teacherCountQuery = () =>
  queryOptions({
    queryKey: ["teacher_count"],
    queryFn: async () => {
      const { count, error } = await supabase
        .from("teachers")
        .select("id", { count: "exact", head: true })
        .eq("status", "active");
      if (error) throw error;
      return count ?? 0;
    },
  });

export const myChildrenQuery = (guardianId: string | null) =>
  queryOptions({
    queryKey: ["my_children", guardianId],
    enabled: !!guardianId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("guardian_students")
        .select("student_id, relation")
        .eq("guardian_profile_id", guardianId!);
      if (error) throw error;
      return data ?? [];
    },
  });

export type TeacherRow = {
  id: string;
  teacher_code: string;
  full_name: string;
  photo_url: string | null;
  dob: string | null;
  gender: string | null;
  parent_name: string | null;
  address: string | null;
  mobile: string | null;
  whatsapp_number: string | null;
  email: string | null;
  qualification: string | null;
  subject: string | null;
  specialization: string | null;
  experience_years: number | null;
  designation: string | null;
  joining_date: string | null;
  duty_time: string | null;
  working_days: string | null;
  employment_status: string;
  monthly_salary: number;
  salary_pay_day: number | null;
  status: string;
  created_at: string;
};

export type InvoiceRow = {
  id: string;
  student_id: string;
  session_id: string | null;
  class_id: string | null;
  period_month: string;
  guide_fee: number;
  extra_guide_fee: number;
  traveling_fee: number;
  hostel_fee: number;
  other_fee: number;
  discount: number;
  total_amount: number;
  due_date: string | null;
  status: string;
  notes: string | null;
  created_at: string;
};

export type PaymentRow = {
  id: string;
  receipt_no: string;
  student_id: string;
  invoice_id: string | null;
  amount: number;
  mode: string;
  reference: string | null;
  paid_on: string;
  remarks: string | null;
  is_cancelled: boolean;
  cancelled_reason: string | null;
  collected_by_name: string | null;
  created_at: string;
};

export const teachersQuery = () =>
  queryOptions({
    queryKey: ["teachers"],
    staleTime: 30_000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("teachers")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as unknown as TeacherRow[];
    },
  });

export const teacherQuery = (id: string) =>
  queryOptions({
    queryKey: ["teacher", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("teachers")
        .select("*")
        .eq("id", id)
        .maybeSingle();
      if (error) throw error;
      return (data ?? null) as unknown as TeacherRow | null;
    },
  });

/** Bills for one calendar month, e.g. month = "2026-08-01". */
export const invoicesForMonthQuery = (month: string) =>
  queryOptions({
    queryKey: ["fee_invoices", month],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("fee_invoices")
        .select("*")
        .eq("period_month", month);
      if (error) throw error;
      return (data ?? []) as unknown as InvoiceRow[];
    },
  });

export const studentInvoicesQuery = (studentId: string) =>
  queryOptions({
    queryKey: ["fee_invoices_student", studentId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("fee_invoices")
        .select("*")
        .eq("student_id", studentId)
        .order("period_month", { ascending: false });
      if (error) throw error;
      return (data ?? []) as unknown as InvoiceRow[];
    },
  });

export const paymentsQuery = (studentId?: string) =>
  queryOptions({
    queryKey: ["fee_payments", studentId ?? "all"],
    queryFn: async () => {
      let q = supabase
        .from("fee_payments")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(studentId ? 100 : 300);
      if (studentId) q = q.eq("student_id", studentId);
      const { data, error } = await q;
      if (error) throw error;
      return (data ?? []) as unknown as PaymentRow[];
    },
  });

export const paymentQuery = (id: string) =>
  queryOptions({
    queryKey: ["fee_payment", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("fee_payments")
        .select("*")
        .eq("id", id)
        .maybeSingle();
      if (error) throw error;
      return (data ?? null) as unknown as PaymentRow | null;
    },
  });

// ============================== Phase 3 ==============================

export type AttendanceRow = {
  id: string;
  student_id: string;
  class_id: string | null;
  section_id: string | null;
  attend_date: string;
  status: string;
  remarks: string | null;
  marked_by_name: string | null;
};

export type HomeworkRow = {
  id: string;
  class_id: string | null;
  section_id: string | null;
  subject: string;
  title: string;
  details: string | null;
  given_date: string;
  due_date: string | null;
  assigned_by_name: string | null;
  created_at: string;
};

export type ExamRow = {
  id: string;
  name: string;
  exam_type: string;
  class_id: string | null;
  session_id: string | null;
  start_date: string | null;
  is_published: boolean;
  created_at: string;
};

export type ExamSubjectRow = {
  id: string;
  exam_id: string;
  name: string;
  max_marks: number;
  pass_marks: number;
  sort_order: number;
};

export type MarkRow = {
  id: string;
  exam_id: string;
  exam_subject_id: string;
  student_id: string;
  marks_obtained: number | null;
  is_absent: boolean;
  remarks: string | null;
};

export const attendanceForDateQuery = (date: string) =>
  queryOptions({
    queryKey: ["attendance", date],
    queryFn: async () => {
      const { data, error } = await supabase.from("attendance").select("*").eq("attend_date", date);
      if (error) throw error;
      return (data ?? []) as unknown as AttendanceRow[];
    },
  });

export const attendanceForStudentQuery = (studentId: string) =>
  queryOptions({
    queryKey: ["attendance_student", studentId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("attendance")
        .select("*")
        .eq("student_id", studentId)
        .order("attend_date", { ascending: false })
        .limit(120);
      if (error) throw error;
      return (data ?? []) as unknown as AttendanceRow[];
    },
  });

export const attendanceRangeQuery = (from: string, to: string) =>
  queryOptions({
    queryKey: ["attendance_range", from, to],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("attendance")
        .select("*")
        .gte("attend_date", from)
        .lte("attend_date", to);
      if (error) throw error;
      return (data ?? []) as unknown as AttendanceRow[];
    },
  });

export const homeworkQuery = (classId?: string) =>
  queryOptions({
    queryKey: ["homework", classId ?? "all"],
    queryFn: async () => {
      let q = supabase
        .from("homework")
        .select("*")
        .order("given_date", { ascending: false })
        .limit(200);
      if (classId) q = q.eq("class_id", classId);
      const { data, error } = await q;
      if (error) throw error;
      return (data ?? []) as unknown as HomeworkRow[];
    },
  });

export const examsQuery = () =>
  queryOptions({
    queryKey: ["exams"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("exams")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as unknown as ExamRow[];
    },
  });

export const examQuery = (id: string) =>
  queryOptions({
    queryKey: ["exam", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("exams").select("*").eq("id", id).maybeSingle();
      if (error) throw error;
      return (data ?? null) as unknown as ExamRow | null;
    },
  });

export const examSubjectsQuery = (examId: string) =>
  queryOptions({
    queryKey: ["exam_subjects", examId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("exam_subjects")
        .select("*")
        .eq("exam_id", examId)
        .order("sort_order");
      if (error) throw error;
      return (data ?? []) as unknown as ExamSubjectRow[];
    },
  });

export const examMarksQuery = (examId: string) =>
  queryOptions({
    queryKey: ["exam_marks", examId],
    queryFn: async () => {
      const { data, error } = await supabase.from("exam_marks").select("*").eq("exam_id", examId);
      if (error) throw error;
      return (data ?? []) as unknown as MarkRow[];
    },
  });

export const marksForStudentQuery = (studentId: string) =>
  queryOptions({
    queryKey: ["exam_marks_student", studentId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("exam_marks")
        .select("*")
        .eq("student_id", studentId);
      if (error) throw error;
      return (data ?? []) as unknown as MarkRow[];
    },
  });

export const allExamSubjectsQuery = () =>
  queryOptions({
    queryKey: ["exam_subjects", "all"],
    queryFn: async () => {
      const { data, error } = await supabase.from("exam_subjects").select("*").order("sort_order");
      if (error) throw error;
      return (data ?? []) as unknown as ExamSubjectRow[];
    },
  });
