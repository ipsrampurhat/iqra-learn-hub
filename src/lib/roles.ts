export const ROLES = [
  "super_admin",
  "office_admin",
  "accountant",
  "teacher",
  "transport_staff",
  "guardian",
  "student",
] as const;

export type AppRole = (typeof ROLES)[number];

export const ROLE_LABEL: Record<AppRole, string> = {
  super_admin: "Super Admin",
  office_admin: "Office / Admin Staff",
  accountant: "Accountant",
  teacher: "Teacher",
  transport_staff: "Transport Staff",
  guardian: "Guardian",
  student: "Student",
};

export const ROLE_SHORT: Record<AppRole, string> = {
  super_admin: "Super Admin",
  office_admin: "Office Staff",
  accountant: "Accountant",
  teacher: "Teacher",
  transport_staff: "Transport",
  guardian: "Guardian",
  student: "Student",
};

export const ROLE_DESCRIPTION: Record<AppRole, string> = {
  super_admin: "Complete control over every module, user and setting.",
  office_admin: "Students, admissions, notices and daily administration.",
  accountant: "Fees, payments, receipts, dues and financial reports.",
  teacher: "Assigned classes, attendance, homework, marks and remarks.",
  transport_staff: "Assigned bus and route, plus bus attendance.",
  guardian: "Only their own child or children.",
  student: "Only their own information.",
};

export const STAFF_ROLES: AppRole[] = [
  "super_admin",
  "office_admin",
  "accountant",
  "teacher",
  "transport_staff",
];

export const ADMIN_ROLES: AppRole[] = ["super_admin", "office_admin"];

export function isStaff(roles: AppRole[]) {
  return roles.some((r) => STAFF_ROLES.includes(r));
}

export function isAdmin(roles: AppRole[]) {
  return roles.some((r) => ADMIN_ROLES.includes(r));
}

export function isSuperAdmin(roles: AppRole[]) {
  return roles.includes("super_admin");
}

/** Permission keys used across the app. */
export type Permission =
  | "students.view"
  | "students.manage"
  | "students.promote"
  | "teachers.view"
  | "teachers.manage"
  | "fees.view"
  | "fees.manage"
  | "transport.view"
  | "transport.manage"
  | "attendance.view"
  | "attendance.manage"
  | "homework.view"
  | "homework.manage"
  | "exams.view"
  | "exams.manage"
  | "reports.view"
  | "settings.manage"
  | "users.manage"
  | "activity.view"
  | "dashboard.admin"
  | "portal.view";

const ADMIN_PERMS: Permission[] = [
  "students.view",
  "students.manage",
  "students.promote",
  "teachers.view",
  "teachers.manage",
  "fees.view",
  "fees.manage",
  "transport.view",
  "transport.manage",
  "attendance.view",
  "attendance.manage",
  "homework.view",
  "homework.manage",
  "exams.view",
  "exams.manage",
  "reports.view",
  "activity.view",
  "dashboard.admin",
];

const PERMISSIONS: Record<AppRole, Permission[]> = {
  super_admin: [...ADMIN_PERMS, "settings.manage", "users.manage"],
  office_admin: ADMIN_PERMS,
  accountant: [
    "students.view",
    "fees.view",
    "fees.manage",
    "reports.view",
    "dashboard.admin",
  ],
  teacher: [
    "students.view",
    "teachers.view",
    "attendance.view",
    "attendance.manage",
    "homework.view",
    "homework.manage",
    "exams.view",
    "exams.manage",
    "reports.view",
    "dashboard.admin",
  ],
  transport_staff: [
    "students.view",
    "transport.view",
    "attendance.view",
    "dashboard.admin",
  ],
  guardian: ["portal.view"],
  student: ["portal.view"],
};

export function can(roles: AppRole[], permission: Permission) {
  return roles.some((role) => PERMISSIONS[role]?.includes(permission));
}
