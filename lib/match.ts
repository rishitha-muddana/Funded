/* The rules pass for matching payments to invoices. Certain matches only.
   Anything it can't be sure of is left for the AI, then for a person. */
export type Invoice = { id: string; customer: string; amount: number; due: string };
export type Payment = { id: string; date: string; amount: number; memo: string };
export type Decision = { id: string; answer: "match" | "none" | "person"; invoices: string[]; why: string; by: "rules" | "ai" };

const c = (n: number) => Math.round(n * 100);
const digits = (memo: string) => memo.match(/INV-?(\d{4,})/i)?.[1];

export function rulesPass(payments: Payment[], invoices: Invoice[]): { decided: Decision[]; left: Payment[] } {
  const paid = new Set<string>();
  const decided: Decision[] = [], left: Payment[] = [];
  const byNo = new Map(invoices.map((i) => [i.id.replace("INV-", ""), i]));
  for (const p of [...payments].sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id))) {
    const no = digits(p.memo);
    const named = no ? byNo.get(no) : undefined;
    if (named && c(named.amount) === c(p.amount) && !paid.has(named.id)) {
      paid.add(named.id);
      decided.push({ id: p.id, answer: "match", invoices: [named.id], why: "Invoice number and amount both agree.", by: "rules" });
    } else left.push(p);
  }
  return { decided, left };
}
