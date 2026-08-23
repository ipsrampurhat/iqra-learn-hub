import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";

import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { StudentForm, type StudentFormValues } from "@/components/students/StudentForm";
import { supabase } from "@/integrations/supabase/client";
import { uploadTo } from "@/lib/storage";
import { logActivity } from "@/lib/activity";
import { toStudentPayload } from "@/lib/students";

export const Route = createFileRoute("/_authenticated/students/new")({
  component: NewStudentPage,
});

function NewStudentPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const create = useMutation({
    mutationFn: async ({ values, photo }: { values: StudentFormValues; photo: File | null }) => {
      const year = new Date(values.admission_date || Date.now()).getFullYear();
      const { data: code, error: codeError } = await supabase.rpc("generate_student_code", {
        _year: year,
      });
      if (codeError) throw codeError;

      const photo_url = photo ? await uploadTo("student-photos", photo, photo.name) : null;
      const { data, error } = await supabase
        .from("students")
        .insert({ ...toStudentPayload(values), student_code: code as string, photo_url })
        .select("id, student_code, full_name")
        .single();
      if (error) throw error;

      await supabase.from("student_class_history").insert({
        student_id: data.id,
        class_id: values.class_id || null,
        session_id: values.session_id || null,
        roll_no: values.roll_no || null,
        event: "admission",
        effective_date: values.admission_date,
      });
      await logActivity({
        action: "student_created",
        entityType: "student",
        entityId: data.id,
        entityLabel: `${data.full_name} (${data.student_code})`,
      });
      return data;
    },
    onSuccess: (data) => {
      void queryClient.invalidateQueries({ queryKey: ["students"] });
      toast.success(`${data.full_name} admitted as ${data.student_code}`);
      void navigate({ to: "/students/$studentId", params: { studentId: data.id } });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  return (
    <AppShell>
      <PageHeader
        eyebrow="Admissions"
        title="New admission"
        description="The student ID number is generated automatically once the record is saved."
        actions={
          <Button asChild variant="outline">
            <Link to="/students">
              <ArrowLeft className="mr-2 size-4" /> All students
            </Link>
          </Button>
        }
      />
      <StudentForm
        submitLabel="Save admission"
        submitting={create.isPending}
        onSubmit={(values, photo) => create.mutate({ values, photo })}
      />
    </AppShell>
  );
}
