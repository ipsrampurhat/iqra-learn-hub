import type { InvoiceRow, PaymentRow, StudentRow } from "@/lib/queries";

export const PAYMENT_MODES = [
  { value: "cash", label: "Cash" },
  { value: "upi", label: "UPI" },
  { value: "bank", label: "Bank transfer" },
  { value: "cheque", label: "Cheque" },
] as const;

export function modeLabel(mode: string) {
  return PAYMENT_MODES.find((m) => m.value === mode)?.label ?? mode;
}

/** First day of a month as an ISO date string, e.g. "2026-08-01". */
export function monthKey(date: Date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-01`;
}

export function monthLabel(key: string) {
  const d = new Date(key);
  if (Number.isNaN(d.getTime())) return key;
  return d.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
}

/** The last 12 months, newest first, as month keys. */
export function recentMonths(count = 12) {
  const now = new Date();
  return Array.from({ length: count }, (_, i) => monthKey(new Date(now.getFullYear(), now.getMonth() - i, 1)));
}

export function invoiceFromStudent(student: StudentRow, month: string, dueDay: number) {
  const total =
    Number(student.monthly_guide_fee) +
    Number(student.extra_guide_fee) +
    Number(student.traveling_fee) +
    Number(student.hostel_fee) +
    Number(student.other_fee) -
    Number(student.discount);
  const base = new Date(month);
  const due = new Date(base.getFullYear(), base.getMonth(), Math.min(Math.max(dueDay, 1), 28));
  return {
    student_id: student.id,
    session_id: student.session_id,
    class_id: student.class_id,
    period_month: month,
    guide_fee: Number(student.monthly_guide_fee),
    extra_guide_fee: Number(student.extra_guide_fee),
    traveling_fee: Number(student.traveling_fee),
    hostel_fee: Number(student.hostel_fee),
    other_fee: Number(student.other_fee),
    discount: Number(student.discount),
    total_amount: Math.max(total, 0),
    due_date: monthKey(due).slice(0, 8) + String(due.getDate()).padStart(2, "0"),
    status: "unpaid",
  };
}

export function paidAgainst(invoiceId: string, payments: PaymentRow[]) {
  return payments
    .filter((p) => p.invoice_id === invoiceId && !p.is_cancelled)
    .reduce((sum, p) => sum + Number(p.amount), 0);
}

export function invoiceStatus(invoice: InvoiceRow, paid: number) {
  if (paid <= 0) return "unpaid";
  if (paid + 0.001 >= Number(invoice.total_amount)) return "paid";
  return "part_paid";
}

export const STATUS_LABEL: Record<string, string> = {
  unpaid: "Unpaid",
  part_paid: "Part paid",
  paid: "Paid",
};
