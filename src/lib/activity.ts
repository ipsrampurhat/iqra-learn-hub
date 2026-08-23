import { supabase } from "@/integrations/supabase/client";

type LogInput = {
  action: string;
  entityType: string;
  entityId?: string | null;
  entityLabel?: string | null;
  details?: Record<string, unknown>;
  actorName?: string | null;
};

/** Records a plain-language activity entry. Never blocks the user action. */
export async function logActivity(input: LogInput) {
  try {
    const { data } = await supabase.auth.getUser();
    await supabase.from("activity_log").insert({
      actor_id: data.user?.id ?? null,
      actor_name: input.actorName ?? null,
      action: input.action,
      entity_type: input.entityType,
      entity_id: input.entityId ?? null,
      entity_label: input.entityLabel ?? null,
      details: (input.details ?? {}) as never,
    });
  } catch {
    /* activity logging must never break the flow */
  }
}

const ACTION_TEXT: Record<string, string> = {
  student_created: "Admitted a new student",
  student_updated: "Updated student details",
  student_archived: "Archived a student record",
  student_restored: "Restored an archived student",
  students_promoted: "Promoted students to the next class",
  account_created: "Created a login",
  account_disabled: "Disabled an account",
  account_enabled: "Re-enabled an account",
  password_reset: "Set a new password",
  roles_changed: "Changed account roles",
  settings_updated: "Updated institution settings",
  session_created: "Started a new academic session",
  class_created: "Added a class",
  document_uploaded: "Uploaded a document",
};

export function actionText(action: string) {
  return ACTION_TEXT[action] ?? action.replace(/_/g, " ");
}
