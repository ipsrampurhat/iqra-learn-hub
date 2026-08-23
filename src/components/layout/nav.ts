import {
  LayoutDashboard,
  Users,
  UserPlus,
  Bus,
  Wallet,
  CalendarCheck,
  BookOpen,
  GraduationCap,
  BarChart3,
  Settings,
  ShieldCheck,
  History,
  Home,
} from "lucide-react";
import type { Permission } from "@/lib/roles";

export type NavItem = {
  label: string;
  to: string;
  icon: typeof Home;
  permission: Permission;
  soon?: boolean;
  exact?: boolean;
};

export type NavGroup = { title: string; items: NavItem[] };

export const NAV: NavGroup[] = [
  {
    title: "Overview",
    items: [
      {
        label: "Dashboard",
        to: "/dashboard",
        icon: LayoutDashboard,
        permission: "dashboard.admin",
        exact: true,
      },
    ],
  },
  {
    title: "People",
    items: [
      { label: "Students", to: "/students", icon: Users, permission: "students.view" },
      { label: "New Admission", to: "/students/new", icon: UserPlus, permission: "students.manage" },
      { label: "Teachers", to: "/teachers", icon: GraduationCap, permission: "teachers.view" },
      { label: "New Teacher", to: "/teachers/new", icon: UserPlus, permission: "teachers.manage" },
    ],
  },
  {
    title: "Operations",
    items: [
      { label: "Fees & Receipts", to: "/fees", icon: Wallet, permission: "fees.view" },
      { label: "Transport", to: "/transport", icon: Bus, permission: "students.view", soon: true },
      { label: "Attendance", to: "/attendance", icon: CalendarCheck, permission: "students.view", soon: true },
      { label: "Homework", to: "/homework", icon: BookOpen, permission: "students.view", soon: true },
      { label: "Exams & Results", to: "/exams", icon: GraduationCap, permission: "students.view", soon: true },
      { label: "Reports", to: "/reports", icon: BarChart3, permission: "students.view", soon: true },
    ],
  },
  {
    title: "Administration",
    items: [
      { label: "Accounts & Roles", to: "/users", icon: ShieldCheck, permission: "users.manage" },
      { label: "Activity Trail", to: "/activity", icon: History, permission: "activity.view" },
      { label: "Settings", to: "/settings", icon: Settings, permission: "settings.manage" },
    ],
  },
];

export const PORTAL_NAV: NavGroup[] = [
  {
    title: "My Portal",
    items: [
      { label: "Home", to: "/portal", icon: Home, permission: "portal.view", exact: true },
    ],
  },
];
