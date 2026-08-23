
CREATE TABLE public.attendance (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  class_id uuid REFERENCES public.classes(id),
  section_id uuid REFERENCES public.sections(id),
  attend_date date NOT NULL DEFAULT CURRENT_DATE,
  status text NOT NULL DEFAULT 'present',
  remarks text,
  marked_by uuid,
  marked_by_name text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (student_id, attend_date)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.attendance TO authenticated;
GRANT ALL ON public.attendance TO service_role;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
CREATE POLICY "attendance readable" ON public.attendance FOR SELECT TO authenticated
USING (public.is_staff(auth.uid()) OR public.is_my_child(student_id)
  OR EXISTS (SELECT 1 FROM public.students s WHERE s.id = attendance.student_id AND s.profile_id = auth.uid()));
CREATE POLICY "attendance managed by staff" ON public.attendance FOR ALL TO authenticated
USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));

CREATE TABLE public.homework (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id uuid REFERENCES public.classes(id),
  section_id uuid REFERENCES public.sections(id),
  subject text NOT NULL,
  title text NOT NULL,
  details text,
  given_date date NOT NULL DEFAULT CURRENT_DATE,
  due_date date,
  assigned_by uuid,
  assigned_by_name text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.homework TO authenticated;
GRANT ALL ON public.homework TO service_role;
ALTER TABLE public.homework ENABLE ROW LEVEL SECURITY;
CREATE POLICY "homework readable" ON public.homework FOR SELECT TO authenticated USING (true);
CREATE POLICY "homework managed by staff" ON public.homework FOR ALL TO authenticated
USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));

CREATE TABLE public.exams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  exam_type text NOT NULL DEFAULT 'unit_test',
  class_id uuid REFERENCES public.classes(id),
  session_id uuid REFERENCES public.academic_sessions(id),
  start_date date,
  is_published boolean NOT NULL DEFAULT false,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.exams TO authenticated;
GRANT ALL ON public.exams TO service_role;
ALTER TABLE public.exams ENABLE ROW LEVEL SECURITY;
CREATE POLICY "exams readable" ON public.exams FOR SELECT TO authenticated
USING (public.is_staff(auth.uid()) OR is_published);
CREATE POLICY "exams managed by staff" ON public.exams FOR ALL TO authenticated
USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));

CREATE TABLE public.exam_subjects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_id uuid NOT NULL REFERENCES public.exams(id) ON DELETE CASCADE,
  name text NOT NULL,
  max_marks numeric NOT NULL DEFAULT 100,
  pass_marks numeric NOT NULL DEFAULT 33,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.exam_subjects TO authenticated;
GRANT ALL ON public.exam_subjects TO service_role;
ALTER TABLE public.exam_subjects ENABLE ROW LEVEL SECURITY;
CREATE POLICY "exam subjects readable" ON public.exam_subjects FOR SELECT TO authenticated USING (true);
CREATE POLICY "exam subjects managed by staff" ON public.exam_subjects FOR ALL TO authenticated
USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));

CREATE TABLE public.exam_marks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_id uuid NOT NULL REFERENCES public.exams(id) ON DELETE CASCADE,
  exam_subject_id uuid NOT NULL REFERENCES public.exam_subjects(id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  marks_obtained numeric,
  is_absent boolean NOT NULL DEFAULT false,
  remarks text,
  entered_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (exam_subject_id, student_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.exam_marks TO authenticated;
GRANT ALL ON public.exam_marks TO service_role;
ALTER TABLE public.exam_marks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "exam marks readable" ON public.exam_marks FOR SELECT TO authenticated
USING (public.is_staff(auth.uid())
  OR ((public.is_my_child(student_id)
      OR EXISTS (SELECT 1 FROM public.students s WHERE s.id = exam_marks.student_id AND s.profile_id = auth.uid()))
    AND EXISTS (SELECT 1 FROM public.exams e WHERE e.id = exam_marks.exam_id AND e.is_published)));
CREATE POLICY "exam marks managed by staff" ON public.exam_marks FOR ALL TO authenticated
USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));

CREATE INDEX idx_attendance_date ON public.attendance(attend_date);
CREATE INDEX idx_homework_date ON public.homework(given_date);
CREATE INDEX idx_exam_marks_exam ON public.exam_marks(exam_id);
