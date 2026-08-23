-- Receipt number generator
CREATE OR REPLACE FUNCTION public.generate_receipt_no(_year integer)
RETURNS text
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.next_code('receipt', _year::text, 'IQRA-RCP-' || _year::text || '-', 4);
$$;

REVOKE ALL ON FUNCTION public.generate_receipt_no(integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.generate_receipt_no(integer) TO authenticated, service_role;

-- Can this user manage money records?
CREATE OR REPLACE FUNCTION public.is_finance(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id
      AND role IN ('super_admin','office_admin','accountant')
  )
$$;

REVOKE ALL ON FUNCTION public.is_finance(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_finance(uuid) TO authenticated, service_role;

CREATE TABLE public.fee_invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES public.students(id),
  session_id uuid REFERENCES public.academic_sessions(id),
  class_id uuid REFERENCES public.classes(id),
  period_month date NOT NULL,
  guide_fee numeric NOT NULL DEFAULT 0,
  extra_guide_fee numeric NOT NULL DEFAULT 0,
  traveling_fee numeric NOT NULL DEFAULT 0,
  hostel_fee numeric NOT NULL DEFAULT 0,
  other_fee numeric NOT NULL DEFAULT 0,
  discount numeric NOT NULL DEFAULT 0,
  total_amount numeric NOT NULL DEFAULT 0,
  due_date date,
  status text NOT NULL DEFAULT 'unpaid',
  notes text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (student_id, period_month)
);

GRANT SELECT, INSERT, UPDATE ON public.fee_invoices TO authenticated;
GRANT ALL ON public.fee_invoices TO service_role;
ALTER TABLE public.fee_invoices ENABLE ROW LEVEL SECURITY;

CREATE POLICY "invoices readable"
ON public.fee_invoices FOR SELECT TO authenticated
USING (
  public.is_staff(auth.uid())
  OR public.is_my_child(student_id)
  OR EXISTS (SELECT 1 FROM public.students s WHERE s.id = fee_invoices.student_id AND s.profile_id = auth.uid())
);

CREATE POLICY "invoices insert by finance"
ON public.fee_invoices FOR INSERT TO authenticated
WITH CHECK (public.is_finance(auth.uid()));

CREATE POLICY "invoices update by finance"
ON public.fee_invoices FOR UPDATE TO authenticated
USING (public.is_finance(auth.uid()))
WITH CHECK (public.is_finance(auth.uid()));

CREATE TRIGGER fee_invoices_touch
BEFORE UPDATE ON public.fee_invoices
FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE INDEX fee_invoices_month_idx ON public.fee_invoices (period_month);
CREATE INDEX fee_invoices_student_idx ON public.fee_invoices (student_id);

CREATE TABLE public.fee_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  receipt_no text NOT NULL UNIQUE,
  student_id uuid NOT NULL REFERENCES public.students(id),
  invoice_id uuid REFERENCES public.fee_invoices(id),
  amount numeric NOT NULL,
  mode text NOT NULL DEFAULT 'cash',
  reference text,
  paid_on date NOT NULL DEFAULT CURRENT_DATE,
  remarks text,
  is_cancelled boolean NOT NULL DEFAULT false,
  cancelled_reason text,
  cancelled_at timestamptz,
  collected_by uuid,
  collected_by_name text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE ON public.fee_payments TO authenticated;
GRANT ALL ON public.fee_payments TO service_role;
ALTER TABLE public.fee_payments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "payments readable"
ON public.fee_payments FOR SELECT TO authenticated
USING (
  public.is_staff(auth.uid())
  OR public.is_my_child(student_id)
  OR EXISTS (SELECT 1 FROM public.students s WHERE s.id = fee_payments.student_id AND s.profile_id = auth.uid())
);

CREATE POLICY "payments insert by finance"
ON public.fee_payments FOR INSERT TO authenticated
WITH CHECK (public.is_finance(auth.uid()));

CREATE POLICY "payments update by finance"
ON public.fee_payments FOR UPDATE TO authenticated
USING (public.is_finance(auth.uid()))
WITH CHECK (public.is_finance(auth.uid()));

CREATE TRIGGER fee_payments_touch
BEFORE UPDATE ON public.fee_payments
FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE INDEX fee_payments_student_idx ON public.fee_payments (student_id);
CREATE INDEX fee_payments_paid_on_idx ON public.fee_payments (paid_on);