import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";

import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import {
  TeacherForm,
  toTeacherPayload,
  type TeacherFormValues,
} from "@/components/teachers/TeacherForm";
import { supabase } from "@/integrations/supabase/client";
import { uploadTo } from "@/lib/storage";
import { logActivity } from "@/lib/activity";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/_authenticated/teachers/new")({
  component: NewTeacherPage,
});

function NewTeacherPage() {
  const { can } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const create = useMutation({
    mutationFn: async ({ values, photo }: { values: TeacherFormValues; photo: File | null }) => {
      const year = new Date(values.joining_date || Date.now()).getFullYear();
      const { data: code, error: codeError } = await supabase.rpc("generate_teacher_code", {
        _year: year,
      });
      if (codeError) throw codeError;

      const photo_url = photo ? await uploadTo("teacher-photos", photo, photo.name) : null;
      const { data, error } = await supabase
        .from("teachers")
        .insert({ ...toTeacherPayload(values), teacher_code: code as string, photo_url })
        .select("id, teacher_code, full_name")
        .single();
      if (error) throw error;

      await logActivity({
        action: "teacher_created",
        entityType: "teacher",
        entityId: data.id,
        entityLabel: `${data.full_name} (${data.teacher_code})`,
      });
      return data;
    },
    onSuccess: (data) => {
      void queryClient.invalidateQueries({ queryKey: ["teachers"] });
      void queryClient.invalidateQueries({ queryKey: ["teacher_count"] });
      toast.success(`${data.full_name} added as ${data.teacher_code}`);
      void navigate({ to: "/teachers/$teacherId", params: { teacherId: data.id } });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  if (!can("teachers.manage")) {
    return (
      <AppShell>
        <PageHeader title="Add teacher" description="You do not have permission to add staff." />
      </AppShell>
    );
  }

  return (
    <AppShell>
      <PageHeader
        eyebrow="People"
        title="Add a teacher"
        description="The teacher ID number is generated automatically once the record is saved."
        actions={
          <Button asChild variant="outline">
            <Link to="/teachers">
              <ArrowLeft className="mr-2 size-4" /> All teachers
            </Link>
          </Button>
        }
      />
      <TeacherForm
        submitLabel="Save teacher"
        submitting={create.isPending}
        onSubmit={(values, photo) => create.mutate({ values, photo })}
      />
    </AppShell>
  );
}
