import type { ExamSubjectRow } from "@/lib/queries";

export type Totals = { obtained: number; max: number };

/** Sum marks a student scored across the exam subjects. Blank entries are skipped, "A" counts as 0. */
export function resultTotals(
  studentId: string,
  subjects: ExamSubjectRow[],
  grid: Record<string, string>,
): Totals {
  let obtained = 0;
  let max = 0;
  for (const sub of subjects) {
    const raw = (grid[`${studentId}:${sub.id}`] ?? "").trim();
    if (raw === "") continue;
    max += Number(sub.max_marks) || 0;
    if (raw.toUpperCase() === "A") continue;
    const n = Number(raw);
    if (!Number.isNaN(n)) obtained += n;
  }
  return { obtained, max };
}

export function percentOf(t: Totals): number {
  if (!t.max) return 0;
  return Math.round((t.obtained / t.max) * 1000) / 10;
}

export function grade(percent: number): string {
  if (percent >= 90) return "A+";
  if (percent >= 80) return "A";
  if (percent >= 70) return "B+";
  if (percent >= 60) return "B";
  if (percent >= 50) return "C";
  if (percent >= 33) return "D";
  return "Needs support";
}
