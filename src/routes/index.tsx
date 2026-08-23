import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "IQRA Education Management System | IQRA Public Mission" },
      {
        name: "description",
        content:
          "Manage admissions, fees, transport, attendance, homework, exams and results for IQRA Public Mission in one place.",
      },
      { property: "og:title", content: "IQRA Education Management System" },
      {
        property: "og:description",
        content:
          "Role-based school management for IQRA Public Mission: students, fees, transport, attendance and results.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  beforeLoad: () => {
    throw redirect({ to: "/dashboard" });
  },
  component: () => null,
});
