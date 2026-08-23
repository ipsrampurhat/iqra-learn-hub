import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const emailPassword = z.object({
  email: z.string().email(),
  password: z.string().min(8, "Use at least 8 characters"),
  fullName: z.string().min(2),
});

const roleEnum = z.enum([
  "super_admin",
  "office_admin",
  "accountant",
  "teacher",
  "transport_staff",
  "guardian",
  "student",
]);

/** True when the institution still needs its first Super Admin account. */
export const needsBootstrap = createServerFn({ method: "GET" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.rpc("super_admin_exists");
  if (error) throw new Error(error.message);
  return { needsBootstrap: data !== true };
});

/** One-time creation of the first Super Admin. Refuses once one exists. */
export const bootstrapSuperAdmin = createServerFn({ method: "POST" })
  .inputValidator((data) => emailPassword.parse(data))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: exists, error: existsError } = await supabaseAdmin.rpc("super_admin_exists");
    if (existsError) throw new Error(existsError.message);
    if (exists === true) {
      throw new Error("A Super Admin account already exists. Ask them to create your account.");
    }

    const created = await supabaseAdmin.auth.admin.createUser({
      email: data.email,
      password: data.password,
      email_confirm: true,
      user_metadata: { full_name: data.fullName },
    });
    if (created.error) throw new Error(created.error.message);
    const userId = created.data.user!.id;

    await supabaseAdmin
      .from("profiles")
      .upsert({ id: userId, full_name: data.fullName, email: data.email });
    const roleRes = await supabaseAdmin
      .from("user_roles")
      .insert({ user_id: userId, role: "super_admin" });
    if (roleRes.error) throw new Error(roleRes.error.message);

    return { ok: true };
  });

async function assertSuperAdmin(supabase: {
  rpc: (fn: "has_role", args: { _user_id: string; _role: "super_admin" }) => PromiseLike<{
    data: unknown;
    error: { message: string } | null;
  }>;
}, userId: string) {
  const { data, error } = await supabase.rpc("has_role", {
    _user_id: userId,
    _role: "super_admin",
  });
  if (error) throw new Error(error.message);
  if (data !== true) throw new Error("Only a Super Admin can manage accounts.");
}

/** Super Admin creates a staff / guardian / student login. */
export const createUserAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    emailPassword
      .extend({
        roles: z.array(roleEnum).min(1, "Pick at least one role"),
        phone: z.string().optional().nullable(),
      })
      .parse(data),
  )
  .handler(async ({ data, context }) => {
    await assertSuperAdmin(context.supabase as never, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const created = await supabaseAdmin.auth.admin.createUser({
      email: data.email,
      password: data.password,
      email_confirm: true,
      user_metadata: { full_name: data.fullName },
    });
    if (created.error) throw new Error(created.error.message);
    const userId = created.data.user!.id;

    await supabaseAdmin.from("profiles").upsert({
      id: userId,
      full_name: data.fullName,
      email: data.email,
      phone: data.phone ?? null,
    });
    const roleRes = await supabaseAdmin
      .from("user_roles")
      .insert(data.roles.map((role) => ({ user_id: userId, role })));
    if (roleRes.error) throw new Error(roleRes.error.message);

    await supabaseAdmin.from("activity_log").insert({
      actor_id: context.userId,
      action: "account_created",
      entity_type: "user",
      entity_id: userId,
      entity_label: `Created a login for ${data.fullName} (${data.roles.join(", ")})`,
    });

    return { ok: true, userId };
  });

/** All accounts with their roles, for the Super Admin user list. */
export const listAccounts = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertSuperAdmin(context.supabase as never, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const [profiles, roles] = await Promise.all([
      supabaseAdmin
        .from("profiles")
        .select("id, full_name, email, phone, is_active, created_at")
        .order("created_at", { ascending: false }),
      supabaseAdmin.from("user_roles").select("user_id, role"),
    ]);
    if (profiles.error) throw new Error(profiles.error.message);
    if (roles.error) throw new Error(roles.error.message);

    return (profiles.data ?? []).map((p) => ({
      ...p,
      roles: (roles.data ?? []).filter((r) => r.user_id === p.id).map((r) => r.role as string),
    }));
  });

/** Enable or disable a login without deleting any history. */
export const setAccountActive = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ userId: z.string().uuid(), isActive: z.boolean() }).parse(data))
  .handler(async ({ data, context }) => {
    await assertSuperAdmin(context.supabase as never, context.userId);
    if (data.userId === context.userId) throw new Error("You cannot disable your own account.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const res = await supabaseAdmin
      .from("profiles")
      .update({ is_active: data.isActive })
      .eq("id", data.userId);
    if (res.error) throw new Error(res.error.message);

    await supabaseAdmin.auth.admin.updateUserById(data.userId, {
      ban_duration: data.isActive ? "none" : "876000h",
    });
    await supabaseAdmin.from("activity_log").insert({
      actor_id: context.userId,
      action: data.isActive ? "account_enabled" : "account_disabled",
      entity_type: "user",
      entity_id: data.userId,
      entity_label: data.isActive ? "Re-enabled an account" : "Disabled an account",
    });
    return { ok: true };
  });

/** Super Admin sets a new password for someone who is locked out. */
export const resetUserPassword = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z.object({ userId: z.string().uuid(), password: z.string().min(8) }).parse(data),
  )
  .handler(async ({ data, context }) => {
    await assertSuperAdmin(context.supabase as never, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const res = await supabaseAdmin.auth.admin.updateUserById(data.userId, {
      password: data.password,
    });
    if (res.error) throw new Error(res.error.message);
    await supabaseAdmin.from("activity_log").insert({
      actor_id: context.userId,
      action: "password_reset",
      entity_type: "user",
      entity_id: data.userId,
      entity_label: "Set a new password for an account",
    });
    return { ok: true };
  });

/** Replaces the role set on an account. */
export const setAccountRoles = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z.object({ userId: z.string().uuid(), roles: z.array(roleEnum).min(1) }).parse(data),
  )
  .handler(async ({ data, context }) => {
    await assertSuperAdmin(context.supabase as never, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    await supabaseAdmin.from("user_roles").delete().eq("user_id", data.userId);
    const res = await supabaseAdmin
      .from("user_roles")
      .insert(data.roles.map((role) => ({ user_id: data.userId, role })));
    if (res.error) throw new Error(res.error.message);
    await supabaseAdmin.from("activity_log").insert({
      actor_id: context.userId,
      action: "roles_changed",
      entity_type: "user",
      entity_id: data.userId,
      entity_label: `Changed account roles to ${data.roles.join(", ")}`,
    });
    return { ok: true };
  });
