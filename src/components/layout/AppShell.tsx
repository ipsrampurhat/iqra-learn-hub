import { useState } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Menu, LogOut, ChevronDown } from "lucide-react";

import { BrandLockup, Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth";
import { ROLE_SHORT } from "@/lib/roles";
import { NAV, PORTAL_NAV, type NavGroup } from "./nav";
import { settingsQuery, sessionsQuery } from "@/lib/queries";
import { initials } from "@/lib/format";

function NavList({ groups, onNavigate }: { groups: NavGroup[]; onNavigate?: () => void }) {
  const { can } = useAuth();
  const { pathname } = useLocation();

  return (
    <nav className="flex flex-col gap-6 px-3 py-4">
      {groups.map((group) => {
        const items = group.items.filter((item) => can(item.permission));
        if (!items.length) return null;
        return (
          <div key={group.title}>
            <p className="px-3 pb-2 text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-sidebar-foreground/45">
              {group.title}
            </p>
            <ul className="space-y-0.5">
              {items.map((item) => {
                const active = item.exact
                  ? pathname === item.to
                  : pathname === item.to || pathname.startsWith(item.to + "/");
                return (
                  <li key={item.to}>
                    {item.soon ? (
                      <span className="flex cursor-not-allowed items-center gap-2.5 rounded-md px-3 py-2 text-sm text-sidebar-foreground/35">
                        <item.icon className="size-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                        <span className="ml-auto text-[0.6rem] uppercase tracking-wider">soon</span>
                      </span>
                    ) : (
                      <Link
                        to={item.to}
                        onClick={onNavigate}
                        className={cn(
                          "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors",
                          active
                            ? "bg-sidebar-accent font-medium text-sidebar-primary"
                            : "text-sidebar-foreground/80 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
                        )}
                      >
                        <item.icon className="size-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const { profile, primaryRole, roles, signOut, isStaff } = useAuth();
  const { data: settings } = useQuery(settingsQuery());
  const { data: sessions } = useQuery(sessionsQuery());

  const groups = isStaff ? NAV : PORTAL_NAV;
  const orgName = settings?.org_name ?? "IQRA Public Mission";
  const currentSession = sessions?.find((s) => s.is_current);

  const sidebar = (
    <div className="flex h-full flex-col bg-sidebar">
      <div className="border-b border-sidebar-border px-5 py-4">
        <BrandLockup orgName={orgName} tagline="Management System" invert size={36} />
      </div>
      <div className="flex-1 overflow-y-auto">
        <NavList groups={groups} onNavigate={() => setOpen(false)} />
      </div>
      <div className="border-t border-sidebar-border px-5 py-3">
        <p className="text-[0.65rem] uppercase tracking-[0.14em] text-sidebar-foreground/45">
          Academic session
        </p>
        <p className="num text-sm font-medium text-sidebar-primary">
          {currentSession?.label ?? "Not set"}
        </p>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="hidden w-64 shrink-0 border-r border-sidebar-border lg:block">
        <div className="sticky top-0 h-screen">{sidebar}</div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-card/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-card/80">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu">
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 border-sidebar-border p-0">
              <SheetTitle className="sr-only">Navigation</SheetTitle>
              {sidebar}
            </SheetContent>
          </Sheet>

          <Link to="/dashboard" className="flex items-center gap-2 lg:hidden">
            <Logo size={26} />
            <span className="font-display text-sm font-semibold">IQRA</span>
          </Link>

          <div className="ml-auto flex items-center gap-2">
            {currentSession && (
              <Badge variant="outline" className="num hidden border-border sm:inline-flex">
                Session {currentSession.label}
              </Badge>
            )}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-9 gap-2 px-2">
                  <span className="grid size-7 place-items-center rounded-full bg-primary text-[0.7rem] font-semibold text-primary-foreground">
                    {initials(profile?.full_name)}
                  </span>
                  <span className="hidden text-left leading-tight sm:block">
                    <span className="block max-w-32 truncate text-xs font-medium">
                      {profile?.full_name ?? "Account"}
                    </span>
                    <span className="block text-[0.65rem] text-muted-foreground">
                      {primaryRole ? ROLE_SHORT[primaryRole] : "No role"}
                    </span>
                  </span>
                  <ChevronDown className="size-3.5 text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="font-normal">
                  <p className="text-sm font-medium">{profile?.full_name}</p>
                  <p className="truncate text-xs text-muted-foreground">{profile?.email}</p>
                  <p className="mt-1 text-[0.7rem] text-muted-foreground">
                    {roles.map((r) => ROLE_SHORT[r]).join(" · ") || "No role assigned"}
                  </p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => void signOut()}>
                  <LogOut className="mr-2 size-4" /> Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
