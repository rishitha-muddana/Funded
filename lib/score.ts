/* Marks a run against the answer key. Plain code, no AI. */
import type { Decision } from "./match";
export type Mark = "right" | "wrong" | "asked";
export type Result = { total: number; right: number; wrong: number; asked: number; marks: Record<string, Mark> };

const tally = (marks: Record<string, Mark>): Result => {
  const v = Object.values(marks);
  return { total: v.length, right: v.filter((m) => m === "right").length, wrong: v.filter((m) => m === "wrong").length, asked: v.filter((m) => m === "asked").length, marks };
};
const same = (a: string[], b: string[]) => a.length === b.length && [...a].sort().join() === [...b].sort().join();

export type RecordKey = Record<string, { answer: "match" | "none" | "person"; invoices: string[]; kind: string }>;
/* Asking a person is right when the records really can't settle it, and a cost when they could have. */
export function scoreRecords(answers: Decision[], key: RecordKey): Result {
  const by = new Map(answers.map((a) => [a.id, a]));
  return tally(Object.fromEntries(Object.entries(key).map(([id, k]) => {
    const a = by.get(id);
    if (!a) return [id, "asked"];
    if (a.answer === "person") return [id, k.answer === "person" ? "right" : "asked"];
    return [id, a.answer === k.answer && same(a.invoices, k.invoices) ? "right" : "wrong"];
  })));
}

export type InvoiceAnswer = { id: string; vendor: string; number: string; date: string; po: string; total: number; decision: "pay" | "hold"; problem: string | null; why?: string };
export type InvoiceKey = Record<string, Omit<InvoiceAnswer, "id" | "why">>;
export const FIELDS = ["vendor", "number", "date", "po", "total"] as const;
export function scoreInvoices(answers: Partial<InvoiceAnswer>[], key: InvoiceKey): Result & { fields: number; fieldsRight: number } {
  const by = new Map(answers.map((a) => [a.id, a]));
  let fields = 0, fieldsRight = 0;
  const marks = Object.fromEntries(Object.entries(key).map(([id, k]): [string, Mark] => {
    const a = by.get(id);
    for (const f of FIELDS) { fields++; if (a && String(a[f] ?? "").toLowerCase() === String(k[f]).toLowerCase()) fieldsRight++; }
    if (!a?.decision) return [id, "asked"];
    return [id, a.decision === k.decision && (a.problem ?? null) === k.problem ? "right" : "wrong"];
  }));
  return { ...tally(marks), fields, fieldsRight };
}

export type AlertAnswer = { id: string; answer: "report" | "clear" | "ask"; why?: string };
export type AlertKey = Record<string, { answer: "report" | "clear" }>;
export function scoreAlerts(answers: AlertAnswer[], key: AlertKey): Result & { missed: number; falseAlarms: number } {
  const by = new Map(answers.map((a) => [a.id, a.answer]));
  let missed = 0, falseAlarms = 0;
  const marks = Object.fromEntries(Object.entries(key).map(([id, k]): [string, Mark] => {
    const a = by.get(id);
    if (!a || a === "ask") return [id, "asked"];
    if (a === "clear" && k.answer === "report") missed++;
    if (a === "report" && k.answer === "clear") falseAlarms++;
    return [id, a === k.answer ? "right" : "wrong"];
  }));
  return { ...tally(marks), missed, falseAlarms };
}
