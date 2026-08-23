import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { Session, User } from "@supabase/supabase-js";

import { supabase } from "@/integrations/supabase/client";
import { can, isAdmin, isStaff, isSuperAdmin, type AppRole, type Permission } from "./roles";

type Profile = {
  id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  is_active: boolean;
};

type AuthValue = {
  session: Session | null;
  user: User | null;
  loading: boolean;
  profile: Profile | null;
  roles: AppRole[];
  primaryRole: AppRole | null;
  can: (permission: Permission) => boolean;
  isStaff: boolean;
  isAdmin: boolean;
  isSuperAdmin: boolean;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthValue | null>(null);

const ROLE_PRIORITY: AppRole[] = [
  "super_admin",
  "office_admin",
  "accountant",
  "teacher",
  "transport_staff",
  "guardian",
  "student",
];

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const queryClient = useQueryClient();

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((event, next) => {
      setSession(next);
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") {
        queryClient.invalidateQueries({ queryKey: ["me"] });
      }
    });
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });
    return () => sub.subscription.unsubscribe();
  }, [queryClient]);

  const userId = session?.user?.id ?? null;

  const { data, isPending } = useQuery({
    queryKey: ["me", userId],
    enabled: !!userId,
    staleTime: 60_000,
    queryFn: async () => {
      const [profileRes, rolesRes] = await Promise.all([
        supabase
          .from("profiles")
          .select("id, full_name, email, phone, is_active")
          .eq("id", userId!)
          .maybeSingle(),
        supabase.from("user_roles").select("role").eq("user_id", userId!),
      ]);
      return {
        profile: (profileRes.data as Profile | null) ?? null,
        roles: ((rolesRes.data ?? []) as { role: AppRole }[]).map((r) => r.role),
      };
    },
  });

  const roles = useMemo(() => data?.roles ?? [], [data]);

  const value = useMemo<AuthValue>(
    () => ({
      session,
      user: session?.user ?? null,
      loading: loading || (!!userId && isPending),
      profile: data?.profile ?? null,
      roles,
      primaryRole: ROLE_PRIORITY.find((r) => roles.includes(r)) ?? null,
      can: (permission) => can(roles, permission),
      isStaff: isStaff(roles),
      isAdmin: isAdmin(roles),
      isSuperAdmin: isSuperAdmin(roles),
      signOut: async () => {
        await queryClient.cancelQueries();
        queryClient.clear();
        await supabase.auth.signOut();
      },
    }),
    [session, loading, userId, isPending, data, roles, queryClient],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
