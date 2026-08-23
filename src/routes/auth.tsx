import { useEffect, useState } from "react";
import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Loader2, ShieldCheck, ArrowLeft } from "lucide-react";

import { BrandLockup } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { bootstrapSuperAdmin, needsBootstrap } from "@/lib/admin.functions";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Staff & Guardian Sign In — IQRA Public Mission" },
      {
        name: "description",
        content:
          "Secure sign in for IQRA Public Mission staff, teachers, guardians and students to reach their records.",
      },
      { property: "og:title", content: "Sign In — IQRA Public Mission" },
      {
        property: "og:description",
        content: "Secure sign in to the IQRA Public Mission education management system.",
      },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const { session } = useAuth();
  const [mode, setMode] = useState<"signin" | "setup">("signin");
  const checkBootstrap = useServerFn(needsBootstrap);

  const { data: bootstrap } = useQuery({
    queryKey: ["needs_bootstrap"],
    queryFn: () => checkBootstrap(),
    staleTime: 60_000,
  });

  useEffect(() => {
    if (session) void navigate({ to: "/dashboard" });
  }, [session, navigate]);

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      <div className="relative hidden flex-col justify-between bg-primary-deep p-10 text-primary-foreground lg:flex">
        <BrandLockup invert size={44} tagline="Education Management System" />
        <div className="max-w-md">
          <h2 className="font-display text-3xl leading-tight text-primary-foreground">
            One record for every child, kept for good.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-primary-foreground/70">
            Admissions, fees, transport, attendance, homework and results — organised by class and
            academic session, with nothing ever deleted. Past students stay searchable years later.
          </p>
          <ul className="mt-8 space-y-3 text-sm text-primary-foreground/80">
            {[
              "Automatic student and teacher ID numbers",
              "Printable ID cards, receipts and reports",
              "Separate access for staff, guardians and students",
            ].map((line) => (
              <li key={line} className="flex items-start gap-2.5">
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-gold" />
                {line}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-xs text-primary-foreground/45">
          Accounts are issued by the office. Never share your password.
        </p>
      </div>

      <div className="flex flex-col items-center justify-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden">
            <BrandLockup size={40} />
          </div>

          {bootstrap?.needsBootstrap && mode === "signin" && (
            <Alert className="mb-5 border-gold/40 bg-gold-soft">
              <ShieldCheck className="size-4" />
              <AlertDescription className="text-gold-foreground">
                No Super Admin exists yet.{" "}
                <button
                  className="font-medium underline underline-offset-2"
                  onClick={() => setMode("setup")}
                >
                  Set up the first account
                </button>
              </AlertDescription>
            </Alert>
          )}

          {mode === "signin" ? <SignInCard /> : <SetupCard onDone={() => setMode("signin")} />}

          <p className="mt-6 text-center text-xs text-muted-foreground">
            <Link to="/" className="inline-flex items-center gap-1 hover:text-foreground">
              <ArrowLeft className="size-3" /> Back to the public page
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

function SignInCard() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const signIn = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Signed in");
      void navigate({ to: "/dashboard" });
    },
    onError: (error: Error) =>
      toast.error(
        error.message.includes("Invalid login")
          ? "That email and password do not match."
          : error.message,
      ),
  });

  return (
    <Card className="border-border">
      <CardHeader>
        <CardTitle className="text-xl">Sign in</CardTitle>
        <CardDescription>Use the email and password issued by the office.</CardDescription>
      </CardHeader>
      <CardContent>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            signIn.mutate();
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor="email">Email address</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@iqra.example"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <Button type="submit" className="w-full" disabled={signIn.isPending}>
            {signIn.isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
            Sign in
          </Button>
          <p className="text-center text-xs text-muted-foreground">
            Forgot your password? The Super Admin can set a new one for you.
          </p>
        </form>
      </CardContent>
    </Card>
  );
}

function SetupCard({ onDone }: { onDone: () => void }) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const bootstrap = useServerFn(bootstrapSuperAdmin);

  const create = useMutation({
    mutationFn: () => bootstrap({ data: { fullName, email, password } }),
    onSuccess: () => {
      toast.success("Super Admin created. You can sign in now.");
      onDone();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  return (
    <Card className="border-gold/40">
      <CardHeader>
        <CardTitle className="text-xl">First-time setup</CardTitle>
        <CardDescription>
          Create the Super Admin account. This is only possible once — afterwards all accounts are
          created from inside the system.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            create.mutate();
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor="name">Full name</Label>
            <Input
              id="name"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Md. Imran Alam"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="setup-email">Email address</Label>
            <Input
              id="setup-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="setup-password">Password</Label>
            <Input
              id="setup-password"
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
            />
          </div>
          <Button type="submit" className="w-full" disabled={create.isPending}>
            {create.isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
            Create Super Admin
          </Button>
          <Button type="button" variant="ghost" className="w-full" onClick={onDone}>
            Back to sign in
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
