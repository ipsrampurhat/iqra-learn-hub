-- ========== ROLES ==========
CREATE TYPE public.app_role AS ENUM ('super_admin','office_admin','accountant','teacher','transport_staff','guardian','student');

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  email text,
  phone text,
  avatar_url text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role);
$$;

CREATE OR REPLACE FUNCTION public.is_staff(_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id
      AND role IN ('super_admin','office_admin','accountant','teacher','transport_staff')
  );
$$;

CREATE OR REPLACE FUNCTION public.is_admin(_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role IN ('super_admin','office_admin')
  );
$$;

CREATE POLICY "own profile read" ON public.profiles FOR SELECT TO authenticated
  USING (id = auth.uid() OR public.is_staff(auth.uid()));
CREATE POLICY "own profile update" ON public.profiles FOR UPDATE TO authenticated
  USING (id = auth.uid() OR public.has_role(auth.uid(),'super_admin'));
CREATE POLICY "super admin manages profiles" ON public.profiles FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'super_admin'))
  WITH CHECK (public.has_role(auth.uid(),'super_admin'));

CREATE POLICY "read own roles" ON public.user_roles FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_staff(auth.uid()));
CREATE POLICY "super admin manages roles" ON public.user_roles FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'super_admin'))
  WITH CHECK (public.has_role(auth.uid(),'super_admin'));

-- ========== SHARED TRIGGER ==========
CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

CREATE TRIGGER trg_profiles_touch BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- ========== ACADEMIC SETUP ==========
CREATE TABLE public.academic_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  label text NOT NULL UNIQUE,
  start_year integer NOT NULL,
  is_current boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.academic_sessions TO authenticated;
GRANT ALL ON public.academic_sessions TO service_role;
ALTER TABLE public.academic_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "sessions readable" ON public.academic_sessions FOR SELECT TO authenticated USING (true);
CREATE POLICY "sessions managed by admin" ON public.academic_sessions FOR ALL TO authenticated
  USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));

CREATE TABLE public.classes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  monthly_guide_fee numeric(10,2) NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.classes TO authenticated;
GRANT ALL ON public.classes TO service_role;
ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "classes readable" ON public.classes FOR SELECT TO authenticated USING (true);
CREATE POLICY "classes managed by admin" ON public.classes FOR ALL TO authenticated
  USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));

CREATE TABLE public.sections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id uuid NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
  name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (class_id, name)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.sections TO authenticated;
GRANT ALL ON public.sections TO service_role;
ALTER TABLE public.sections ENABLE ROW LEVEL SECURITY;
CREATE POLICY "sections readable" ON public.sections FOR SELECT TO authenticated USING (true);
CREATE POLICY "sections managed by admin" ON public.sections FOR ALL TO authenticated
  USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));

-- ========== TRANSPORT ==========
CREATE TABLE public.transport_routes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  route_number text NOT NULL UNIQUE,
  name text NOT NULL,
  bus_number text,
  driver_name text,
  driver_mobile text,
  helper_name text,
  helper_mobile text,
  pickup_time time,
  arrival_time time,
  traveling_fee numeric(10,2) NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  staff_profile_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.transport_routes TO authenticated;
GRANT ALL ON public.transport_routes TO service_role;
ALTER TABLE public.transport_routes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "routes readable" ON public.transport_routes FOR SELECT TO authenticated USING (true);
CREATE POLICY "routes managed by admin" ON public.transport_routes FOR ALL TO authenticated
  USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));
CREATE TRIGGER trg_routes_touch BEFORE UPDATE ON public.transport_routes
FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE TABLE public.transport_stops (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  route_id uuid NOT NULL REFERENCES public.transport_routes(id) ON DELETE CASCADE,
  name text NOT NULL,
  pickup_time time,
  drop_time time,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.transport_stops TO authenticated;
GRANT ALL ON public.transport_stops TO service_role;
ALTER TABLE public.transport_stops ENABLE ROW LEVEL SECURITY;
CREATE POLICY "stops readable" ON public.transport_stops FOR SELECT TO authenticated USING (true);
CREATE POLICY "stops managed by admin" ON public.transport_stops FOR ALL TO authenticated
  USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));

-- ========== TEACHERS ==========
CREATE TABLE public.teachers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_code text NOT NULL UNIQUE,
  profile_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  full_name text NOT NULL,
  photo_url text,
  dob date,
  gender text,
  parent_name text,
  address text,
  mobile text,
  whatsapp_number text,
  email text,
  qualification text,
  subject text,
  specialization text,
  experience_years numeric(4,1),
  designation text,
  joining_date date,
  duty_time text,
  working_days text,
  employment_status text NOT NULL DEFAULT 'active',
  monthly_salary numeric(10,2) NOT NULL DEFAULT 0,
  salary_pay_day integer,
  status text NOT NULL DEFAULT 'active',
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.teachers TO authenticated;
GRANT ALL ON public.teachers TO service_role;
ALTER TABLE public.teachers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "teachers readable by staff" ON public.teachers FOR SELECT TO authenticated
  USING (public.is_staff(auth.uid()) OR profile_id = auth.uid());
CREATE POLICY "teachers managed by admin" ON public.teachers FOR ALL TO authenticated
  USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));
CREATE TRIGGER trg_teachers_touch BEFORE UPDATE ON public.teachers
FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- ========== STUDENTS ==========
CREATE TABLE public.students (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_code text NOT NULL UNIQUE,
  profile_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  full_name text NOT NULL,
  dob date,
  gender text,
  session_id uuid REFERENCES public.academic_sessions(id) ON DELETE SET NULL,
  class_id uuid REFERENCES public.classes(id) ON DELETE SET NULL,
  section_id uuid REFERENCES public.sections(id) ON DELETE SET NULL,
  roll_no text,
  admission_date date NOT NULL DEFAULT current_date,
  photo_url text,
  father_name text,
  mother_name text,
  guardian_name text,
  guardian_relation text,
  guardian_mobile text,
  whatsapp_number text,
  govt_school_name text,
  govt_school_id text,
  govt_school_class text,
  village text,
  post_office text,
  police_station text,
  district text,
  pin_code text,
  full_address text,
  transport_required boolean NOT NULL DEFAULT false,
  route_id uuid REFERENCES public.transport_routes(id) ON DELETE SET NULL,
  bus_number text,
  pickup_stop_id uuid REFERENCES public.transport_stops(id) ON DELETE SET NULL,
  pickup_time time,
  drop_stop_id uuid REFERENCES public.transport_stops(id) ON DELETE SET NULL,
  drop_time time,
  traveling_fee numeric(10,2) NOT NULL DEFAULT 0,
  monthly_guide_fee numeric(10,2) NOT NULL DEFAULT 0,
  extra_guide_fee numeric(10,2) NOT NULL DEFAULT 0,
  hostel_fee numeric(10,2) NOT NULL DEFAULT 0,
  other_fee numeric(10,2) NOT NULL DEFAULT 0,
  discount numeric(10,2) NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'active',
  archived_at timestamptz,
  notes text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_students_class ON public.students(class_id);
CREATE INDEX idx_students_session ON public.students(session_id);
CREATE INDEX idx_students_route ON public.students(route_id);
CREATE INDEX idx_students_status ON public.students(status);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.students TO authenticated;
GRANT ALL ON public.students TO service_role;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.guardian_students (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  guardian_profile_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  relation text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (guardian_profile_id, student_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.guardian_students TO authenticated;
GRANT ALL ON public.guardian_students TO service_role;
ALTER TABLE public.guardian_students ENABLE ROW LEVEL SECURITY;
CREATE POLICY "guardian links readable" ON public.guardian_students FOR SELECT TO authenticated
  USING (guardian_profile_id = auth.uid() OR public.is_staff(auth.uid()));
CREATE POLICY "guardian links managed by admin" ON public.guardian_students FOR ALL TO authenticated
  USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));

CREATE OR REPLACE FUNCTION public.is_my_child(_student_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.guardian_students
    WHERE student_id = _student_id AND guardian_profile_id = auth.uid()
  );
$$;

CREATE POLICY "students readable" ON public.students FOR SELECT TO authenticated
  USING (public.is_staff(auth.uid()) OR profile_id = auth.uid() OR public.is_my_child(id));
CREATE POLICY "students managed by admin" ON public.students FOR ALL TO authenticated
  USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));
CREATE TRIGGER trg_students_touch BEFORE UPDATE ON public.students
FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE TABLE public.student_class_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  session_id uuid REFERENCES public.academic_sessions(id) ON DELETE SET NULL,
  session_label text,
  class_id uuid REFERENCES public.classes(id) ON DELETE SET NULL,
  class_name text,
  section_name text,
  roll_no text,
  event text NOT NULL DEFAULT 'promotion',
  effective_date date NOT NULL DEFAULT current_date,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_sch_student ON public.student_class_history(student_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.student_class_history TO authenticated;
GRANT ALL ON public.student_class_history TO service_role;
ALTER TABLE public.student_class_history ENABLE ROW LEVEL SECURITY;
CREATE POLICY "history readable" ON public.student_class_history FOR SELECT TO authenticated
  USING (public.is_staff(auth.uid()) OR public.is_my_child(student_id)
    OR EXISTS (SELECT 1 FROM public.students s WHERE s.id = student_id AND s.profile_id = auth.uid()));
CREATE POLICY "history managed by admin" ON public.student_class_history FOR ALL TO authenticated
  USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));

CREATE TABLE public.student_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  title text NOT NULL,
  file_path text NOT NULL,
  mime_type text,
  uploaded_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.student_documents TO authenticated;
GRANT ALL ON public.student_documents TO service_role;
ALTER TABLE public.student_documents ENABLE ROW LEVEL SECURITY;
CREATE POLICY "documents readable" ON public.student_documents FOR SELECT TO authenticated
  USING (public.is_staff(auth.uid()) OR public.is_my_child(student_id)
    OR EXISTS (SELECT 1 FROM public.students s WHERE s.id = student_id AND s.profile_id = auth.uid()));
CREATE POLICY "documents managed by staff" ON public.student_documents FOR ALL TO authenticated
  USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));

-- ========== SETTINGS ==========
CREATE TABLE public.org_settings (
  id boolean PRIMARY KEY DEFAULT true CHECK (id),
  org_name text NOT NULL DEFAULT 'IQRA PUBLIC MISSION',
  tagline text NOT NULL DEFAULT 'Education Management System',
  logo_url text,
  address text,
  mobile text,
  whatsapp text,
  email text,
  current_session_id uuid REFERENCES public.academic_sessions(id) ON DELETE SET NULL,
  fee_due_day integer NOT NULL DEFAULT 5,
  late_fee_per_day numeric(10,2) NOT NULL DEFAULT 20,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.org_settings TO authenticated;
GRANT ALL ON public.org_settings TO service_role;
ALTER TABLE public.org_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "settings readable" ON public.org_settings FOR SELECT TO authenticated USING (true);
CREATE POLICY "settings managed by admin" ON public.org_settings FOR ALL TO authenticated
  USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));
CREATE TRIGGER trg_settings_touch BEFORE UPDATE ON public.org_settings
FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- ========== ACTIVITY LOG ==========
CREATE TABLE public.activity_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid,
  actor_name text,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id uuid,
  entity_label text,
  details jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_activity_entity ON public.activity_log(entity_type, entity_id);
CREATE INDEX idx_activity_created ON public.activity_log(created_at DESC);
GRANT SELECT, INSERT ON public.activity_log TO authenticated;
GRANT ALL ON public.activity_log TO service_role;
ALTER TABLE public.activity_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "activity readable by staff" ON public.activity_log FOR SELECT TO authenticated
  USING (public.is_staff(auth.uid()));
CREATE POLICY "activity insert by staff" ON public.activity_log FOR INSERT TO authenticated
  WITH CHECK (public.is_staff(auth.uid()));

-- ========== ID GENERATION ==========
CREATE TABLE public.id_counters (
  kind text NOT NULL,
  scope text NOT NULL,
  last_value integer NOT NULL DEFAULT 0,
  PRIMARY KEY (kind, scope)
);
GRANT ALL ON public.id_counters TO service_role;
ALTER TABLE public.id_counters ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.next_code(_kind text, _scope text, _prefix text, _pad integer)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v integer;
BEGIN
  INSERT INTO public.id_counters(kind, scope, last_value)
  VALUES (_kind, _scope, 1)
  ON CONFLICT (kind, scope) DO UPDATE SET last_value = public.id_counters.last_value + 1
  RETURNING last_value INTO v;
  RETURN _prefix || lpad(v::text, _pad, '0');
END; $$;

CREATE OR REPLACE FUNCTION public.generate_student_code(_year integer)
RETURNS text LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  SELECT public.next_code('student', _year::text, 'IQRA-STU-' || _year || '-', 4);
$$;

CREATE OR REPLACE FUNCTION public.generate_teacher_code(_year integer)
RETURNS text LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  SELECT public.next_code('teacher', _year::text, 'IQRA-TCH-' || _year || '-', 3);
$$;

GRANT EXECUTE ON FUNCTION public.generate_student_code(integer) TO authenticated;
GRANT EXECUTE ON FUNCTION public.generate_teacher_code(integer) TO authenticated;

-- ========== BOOTSTRAP HELPERS ==========
CREATE OR REPLACE FUNCTION public.super_admin_exists()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE role = 'super_admin');
$$;
GRANT EXECUTE ON FUNCTION public.super_admin_exists() TO anon, authenticated;

-- ========== SEED ==========
INSERT INTO public.academic_sessions (label, start_year, is_current) VALUES
  ('2025-2026', 2025, false),
  ('2026-2027', 2026, true);

INSERT INTO public.classes (name, sort_order, monthly_guide_fee) VALUES
  ('Nursery', 1, 800), ('LKG', 2, 900), ('UKG', 3, 900),
  ('Class I', 4, 1000), ('Class II', 5, 1000), ('Class III', 6, 1100),
  ('Class IV', 7, 1100), ('Class V', 8, 1200), ('Class VI', 9, 1300),
  ('Class VII', 10, 1300), ('Class VIII', 11, 1400);

INSERT INTO public.sections (class_id, name)
SELECT c.id, s.n FROM public.classes c CROSS JOIN (VALUES ('A'),('B')) AS s(n);

INSERT INTO public.org_settings (id, current_session_id)
SELECT true, id FROM public.academic_sessions WHERE is_current;

INSERT INTO public.transport_routes (route_number, name, bus_number, driver_name, driver_mobile, helper_name, helper_mobile, pickup_time, arrival_time, traveling_fee) VALUES
  ('Route 01','Rampurhat Town','WB-53-1234','Sk. Rafiq','9800000001','Md. Alam','9800000002','07:00','08:15',600),
  ('Route 02','Bogtui - Munsuba','WB-53-5678','Bipul Das','9800000003','Sujit Roy','9800000004','07:10','08:20',700);

INSERT INTO public.transport_stops (route_id, name, pickup_time, drop_time, sort_order)
SELECT r.id, v.n, v.p::time, v.d::time, v.o FROM public.transport_routes r
JOIN (VALUES
  ('Route 01','Rampurhat','07:00','14:30',1),
  ('Route 01','Bogtui','07:15','14:15',2),
  ('Route 01','IQRA','08:15','13:45',3),
  ('Route 02','Munsuba Mor','07:10','14:35',1),
  ('Route 02','Bogtui','07:25','14:20',2),
  ('Route 02','IQRA','08:20','13:45',3)
) AS v(rn,n,p,d,o) ON v.rn = r.route_number;

-- ========== STORAGE POLICIES ==========
CREATE POLICY "staff read media" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id IN ('student-photos','teacher-photos','org-assets','student-documents'));
CREATE POLICY "staff upload media" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id IN ('student-photos','teacher-photos','org-assets','student-documents')
    AND public.is_staff(auth.uid()));
CREATE POLICY "staff update media" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id IN ('student-photos','teacher-photos','org-assets','student-documents')
    AND public.is_staff(auth.uid()));
CREATE POLICY "admin delete media" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id IN ('student-photos','teacher-photos','org-assets','student-documents')
    AND public.is_admin(auth.uid()));