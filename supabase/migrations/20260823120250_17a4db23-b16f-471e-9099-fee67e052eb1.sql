REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM anon, public;
REVOKE EXECUTE ON FUNCTION public.is_staff(uuid) FROM anon, public;
REVOKE EXECUTE ON FUNCTION public.is_admin(uuid) FROM anon, public;
REVOKE EXECUTE ON FUNCTION public.is_my_child(uuid) FROM anon, public;
REVOKE EXECUTE ON FUNCTION public.super_admin_exists() FROM anon, public, authenticated;
REVOKE EXECUTE ON FUNCTION public.next_code(text, text, text, integer) FROM anon, public, authenticated;
REVOKE EXECUTE ON FUNCTION public.touch_updated_at() FROM anon, public, authenticated;
REVOKE EXECUTE ON FUNCTION public.generate_student_code(integer) FROM anon, public;
REVOKE EXECUTE ON FUNCTION public.generate_teacher_code(integer) FROM anon, public;

GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_staff(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_admin(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_my_child(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.generate_student_code(integer) TO authenticated;
GRANT EXECUTE ON FUNCTION public.generate_teacher_code(integer) TO authenticated;

CREATE POLICY "counters not directly accessible" ON public.id_counters FOR SELECT TO authenticated USING (false);