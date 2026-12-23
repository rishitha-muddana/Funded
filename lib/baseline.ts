/* What simple rules manage without AI, so every AI score has something to beat. */
import type { AlertAnswer, InvoiceAnswer } from "./score";

const num = (s?: string) => (s ? Number(s.replace(/,/g, "")) : undefined);

export function readByRules(doc: { id: string; text: string }): Partial<InvoiceAnswer> {
  const t = doc.text;
  const date = t.match(/\b(20\d\d-\d\d-\d\d)\b/)?.[1] ?? (() => { const m = t.match(/\b(January|February|March|April|May|June|July|August|September|October|November|December) (\d{1,2}), (20\d\d)\b/); return m ? new Date(`${m[0]} UTC`).toISOString().slice(0, 10) : undefined; })();
  return { id: doc.id, vendor: t.match(/^From: (.+)$/m)?.[1] ?? t.split("\n")[0], number: t.match(/(?:Invoice|Doc#|Ref no\.)\s+([\w/-]*\d[\w/-]*)/)?.[1], date, po: t.match(/PO[- ]?\d{4}/)?.[0]?.replace(" ", "-"), total: num(t.match(/total[^\d\n]*([\d,]+\.\d\d)/i)?.[1]) };
}

export type Alert = { id: string; customer: string; profile: string; payment: { amount: number; usual: number; at: string; to: string }; clues: string[] };
export const flags = (a: Alert) => [
  a.payment.to.startsWith("Someone they've never"), a.payment.amount >= 6 * a.payment.usual, Number(a.payment.at.slice(0, 2)) < 6,
  a.clues[0].includes("first seen"), a.clues[1].includes("no trip"), a.clues[2].startsWith("Password changed"), Number(a.clues[3].match(/\d+/)![0]) < 25, a.clues[4].startsWith("Hasn't"),
].filter(Boolean).length;
export const alertByRules = (a: Alert): AlertAnswer => ({ id: a.id, answer: flags(a) >= 4 ? "report" : "clear" });
