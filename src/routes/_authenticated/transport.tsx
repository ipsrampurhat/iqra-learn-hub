import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Bus, Loader2, MapPin, Plus, Users } from "lucide-react";

import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/layout/PageHeader";
import { StatCard } from "@/components/layout/StatCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { routesQuery, stopsQuery, studentsQuery, type RouteRow } from "@/lib/queries";
import { logActivity } from "@/lib/activity";
import { downloadFile, inr, timeLabel, toCsv } from "@/lib/format";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/_authenticated/transport")({
  component: TransportPage,
});

type RouteForm = {
  route_number: string;
  name: string;
  bus_number: string;
  driver_name: string;
  driver_mobile: string;
  helper_name: string;
  helper_mobile: string;
  pickup_time: string;
  arrival_time: string;
  traveling_fee: string;
};

const EMPTY: RouteForm = {
  route_number: "",
  name: "",
  bus_number: "",
  driver_name: "",
  driver_mobile: "",
  helper_name: "",
  helper_mobile: "",
  pickup_time: "",
  arrival_time: "",
  traveling_fee: "0",
};

function TransportPage() {
  const { can } = useAuth();
  const queryClient = useQueryClient();
  const routes = useQuery(routesQuery());
  const stops = useQuery(stopsQuery());
  const students = useQuery(studentsQuery());

  const [editing, setEditing] = useState<RouteRow | null>(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<RouteForm>(EMPTY);
  const [stopName, setStopName] = useState<Record<string, string>>({});

  const riders = useMemo(
    () => (students.data ?? []).filter((s) => s.status === "active" && s.transport_required),
    [students.data],
  );

  const totals = useMemo(
    () => ({
      routes: (routes.data ?? []).filter((r) => r.is_active).length,
      riders: riders.length,
      fee: riders.reduce((sum, s) => sum + Number(s.traveling_fee), 0),
    }),
    [routes.data, riders],
  );

  const openNew = () => {
    setEditing(null);
    setForm(EMPTY);
    setOpen(true);
  };

  const openEdit = (r: RouteRow) => {
    setEditing(r);
    setForm({
      route_number: r.route_number,
      name: r.name,
      bus_number: r.bus_number ?? "",
      driver_name: r.driver_name ?? "",
      driver_mobile: r.driver_mobile ?? "",
      helper_name: (r as { helper_name?: string | null }).helper_name ?? "",
      helper_mobile: (r as { helper_mobile?: string | null }).helper_mobile ?? "",
      pickup_time: r.pickup_time ?? "",
      arrival_time: (r as { arrival_time?: string | null }).arrival_time ?? "",
      traveling_fee: String(r.traveling_fee ?? 0),
    });
    setOpen(true);
  };

  const saveRoute = useMutation({
    mutationFn: async () => {
      if (!form.route_number.trim() || !form.name.trim())
        throw new Error("Route number and name are needed");
      const payload = {
        route_number: form.route_number.trim(),
        name: form.name.trim(),
        bus_number: form.bus_number.trim() || null,
        driver_name: form.driver_name.trim() || null,
        driver_mobile: form.driver_mobile.trim() || null,
        helper_name: form.helper_name.trim() || null,
        helper_mobile: form.helper_mobile.trim() || null,
        pickup_time: form.pickup_time || null,
        arrival_time: form.arrival_time || null,
        traveling_fee: Number(form.traveling_fee) || 0,
      };
      const { error } = editing
        ? await supabase.from("transport_routes").update(payload).eq("id", editing.id)
        : await supabase.from("transport_routes").insert(payload);
      if (error) throw error;
      await logActivity({
        action: editing ? "route_updated" : "route_added",
        entityType: "transport_route",
        entityId: editing?.id ?? null,
        entityLabel: `${payload.route_number} — ${payload.name}`,
      });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["routes"] });
      setOpen(false);
      toast.success(editing ? "Route updated" : "Route added");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const addStop = useMutation({
    mutationFn: async (routeId: string) => {
      const name = (stopName[routeId] ?? "").trim();
      if (!name) throw new Error("Enter the stop name");
      const count = (stops.data ?? []).filter((s) => s.route_id === routeId).length;
      const { error } = await supabase
        .from("transport_stops")
        .insert({ route_id: routeId, name, sort_order: count });
      if (error) throw error;
    },
    onSuccess: (_d, routeId) => {
      void queryClient.invalidateQueries({ queryKey: ["stops"] });
      setStopName((prev) => ({ ...prev, [routeId]: "" }));
      toast.success("Stop added");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const manage = can("transport.manage");

  return (
    <AppShell>
      <PageHeader
        eyebrow="Operations"
        title="Transport"
        description="Buses, routes, stops and the children travelling on each one."
        actions={
          <>
            <Button
              variant="outline"
              onClick={() =>
                downloadFile(
                  "transport-riders.csv",
                  toCsv(
                    riders.map((s) => ({
                      student_code: s.student_code,
                      full_name: s.full_name,
                      route:
                        routes.data?.find((r) => r.id === s.route_id)?.route_number ?? "Unassigned",
                      bus: s.bus_number ?? "",
                      pickup: s.pickup_time ?? "",
                      fee: s.traveling_fee,
                      mobile: s.guardian_mobile ?? "",
                    })),
                    [
                      { key: "student_code", label: "Student ID" },
                      { key: "full_name", label: "Name" },
                      { key: "route", label: "Route" },
                      { key: "bus", label: "Bus" },
                      { key: "pickup", label: "Pickup" },
                      { key: "fee", label: "Monthly fee" },
                      { key: "mobile", label: "Guardian mobile" },
                    ],
                  ),
                )
              }
            >
              Export riders
            </Button>
            {manage && (
              <Button onClick={openNew}>
                <Plus className="mr-2 size-4" /> Add route
              </Button>
            )}
          </>
        }
      />

      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <StatCard label="Active routes" value={String(totals.routes)} icon={<Bus className="size-4" />} />
        <StatCard label="Children travelling" value={String(totals.riders)} icon={<Users className="size-4" />} />
        <StatCard label="Monthly transport fee" value={inr(totals.fee)} tone="gold" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {(routes.data ?? []).map((r) => {
          const routeStops = (stops.data ?? []).filter((s) => s.route_id === r.id);
          const routeRiders = riders.filter((s) => s.route_id === r.id);
          return (
            <section key={r.id} className="rounded-lg border border-border bg-card">
              <header className="flex flex-wrap items-start gap-3 border-b border-border px-4 py-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <Badge>{r.route_number}</Badge>
                    {!r.is_active && <Badge variant="secondary">Inactive</Badge>}
                  </div>
                  <h2 className="mt-1 font-display text-base font-semibold">{r.name}</h2>
                  <p className="text-xs text-muted-foreground">
                    Bus {r.bus_number ?? "—"} · Pickup {timeLabel(r.pickup_time)} · Fee{" "}
                    {inr(r.traveling_fee)}
                  </p>
                </div>
                {manage && (
                  <Button size="sm" variant="outline" onClick={() => openEdit(r)}>
                    Edit
                  </Button>
                )}
              </header>

              <div className="grid gap-4 px-4 py-3 sm:grid-cols-2">
                <div>
                  <p className="label-caps mb-1">Crew</p>
                  <p className="text-sm">{r.driver_name ?? "Driver not set"}</p>
                  <p className="num text-xs text-muted-foreground">{r.driver_mobile ?? "—"}</p>
                </div>
                <div>
                  <p className="label-caps mb-1">Children on board</p>
                  <p className="text-sm font-medium">{routeRiders.length}</p>
                </div>
              </div>

              <div className="border-t border-border px-4 py-3">
                <p className="label-caps mb-2">Stops</p>
                <ul className="mb-2 space-y-1">
                  {routeStops.map((s) => (
                    <li key={s.id} className="flex items-center gap-2 text-sm">
                      <MapPin className="size-3.5 shrink-0 text-muted-foreground" />
                      <span className="min-w-0 flex-1 truncate">{s.name}</span>
                      <span className="num text-xs text-muted-foreground">
                        {timeLabel(s.pickup_time)}
                      </span>
                    </li>
                  ))}
                  {routeStops.length === 0 && (
                    <li className="text-sm text-muted-foreground">No stops added yet.</li>
                  )}
                </ul>
                {manage && (
                  <div className="flex gap-2">
                    <Input
                      value={stopName[r.id] ?? ""}
                      onChange={(e) => setStopName((p) => ({ ...p, [r.id]: e.target.value }))}
                      placeholder="New stop name"
                      className="h-9"
                    />
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => addStop.mutate(r.id)}
                      disabled={addStop.isPending}
                    >
                      Add
                    </Button>
                  </div>
                )}
              </div>

              {routeRiders.length > 0 && (
                <ul className="divide-y divide-border border-t border-border">
                  {routeRiders.slice(0, 6).map((s) => (
                    <li key={s.id} className="flex items-center gap-3 px-4 py-2 text-sm">
                      <Link
                        to="/students/$studentId"
                        params={{ studentId: s.id }}
                        className="min-w-0 flex-1 truncate hover:underline"
                      >
                        {s.full_name}
                      </Link>
                      <span className="text-xs text-muted-foreground">
                        {timeLabel(s.pickup_time)}
                      </span>
                    </li>
                  ))}
                  {routeRiders.length > 6 && (
                    <li className="px-4 py-2 text-xs text-muted-foreground">
                      + {routeRiders.length - 6} more children on this route
                    </li>
                  )}
                </ul>
              )}
            </section>
          );
        })}
        {(routes.data ?? []).length === 0 && (
          <p className="rounded-lg border border-border bg-card px-4 py-12 text-center text-sm text-muted-foreground">
            {routes.isPending ? "Loading…" : "No routes yet. Add the first bus route."}
          </p>
        )}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit route" : "Add route"}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Route number" value={form.route_number} onChange={(v) => setForm({ ...form, route_number: v })} />
            <Field label="Route name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} />
            <Field label="Bus number" value={form.bus_number} onChange={(v) => setForm({ ...form, bus_number: v })} />
            <Field label="Monthly fee" value={form.traveling_fee} onChange={(v) => setForm({ ...form, traveling_fee: v })} />
            <Field label="Driver name" value={form.driver_name} onChange={(v) => setForm({ ...form, driver_name: v })} />
            <Field label="Driver mobile" value={form.driver_mobile} onChange={(v) => setForm({ ...form, driver_mobile: v })} />
            <Field label="Helper name" value={form.helper_name} onChange={(v) => setForm({ ...form, helper_name: v })} />
            <Field label="Helper mobile" value={form.helper_mobile} onChange={(v) => setForm({ ...form, helper_mobile: v })} />
            <Field label="Pickup time" type="time" value={form.pickup_time} onChange={(v) => setForm({ ...form, pickup_time: v })} />
            <Field label="School arrival" type="time" value={form.arrival_time} onChange={(v) => setForm({ ...form, arrival_time: v })} />
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => saveRoute.mutate()} disabled={saveRoute.isPending}>
              {saveRoute.isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
              Save route
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
}) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      <Input type={type} value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
