import assert from "node:assert/strict"; import { readFileSync } from "node:fs"; import { test } from "node:test";
import { alertByRules } from "../lib/baseline"; import { rulesPass } from "../lib/match"; import { runLive } from "../lib/live"; import { scoreAlerts, scoreInvoices, scoreRecords } from "../lib/score";
const j = (f: string) => JSON.parse(readFileSync(new URL(`../data/tests/${f}.json`, import.meta.url), "utf8"));
const rec = j("records"), key = j("records.key");
test("rules never make a wrong match and never use an invoice twice", () => { const { decided } = rulesPass(rec.payments, rec.invoices); assert.equal(scoreRecords(decided, key).wrong, 0); const ids = decided.flatMap((d) => d.invoices); assert.equal(new Set(ids).size, ids.length); });
test("changing an amount stops the rules from matching it", () => { const p = rec.payments.map((x: any) => (x.id === "P01" ? { ...x, amount: x.amount + 0.01 } : x)); assert.ok(rulesPass(p, rec.invoices).left.some((x) => x.id === "P01")); });
test("the numbers on the site are the numbers in the files", () => {
  const { decided } = rulesPass(rec.payments, rec.invoices); const all = scoreRecords([...decided, ...j("records.run").answers], key); assert.deepEqual([all.right, all.wrong, decided.length], [50, 0, 27]);
  const inv = scoreInvoices(j("invoices.run").answers, j("invoices.key")); assert.deepEqual([inv.right, inv.fieldsRight, inv.fields], [12, 60, 60]);
  const ai = scoreAlerts(j("suspicious.run").answers, j("suspicious.key")), rules = scoreAlerts(j("suspicious").alerts.map(alertByRules), j("suspicious.key"));
  assert.deepEqual([ai.right, ai.wrong, ai.asked, ai.missed], [18, 1, 5, 0]); assert.deepEqual([rules.right, rules.wrong, rules.missed], [20, 4, 2]);
});
test("guessing when the records can't settle it counts as wrong", () => { const id = Object.keys(key).find((k) => key[k].answer === "person")!; assert.equal(scoreRecords([{ id, answer: "match", invoices: ["INV-4101"], why: "", by: "ai" }], { [id]: key[id] }).wrong, 1); });
test("no answer key leaks into the questions", () => { for (const f of ["records", "invoices", "suspicious"]) assert.ok(!/"(kind|answer|problem|decision)"/.test(JSON.stringify(j(f)))); });
const reply = (input: unknown, status = 200) => (async () => new Response(JSON.stringify({ content: [{ type: "tool_use", input }], usage: { input_tokens: 1, output_tokens: 1 } }), { status })) as unknown as typeof fetch;
test("live answers are checked and repeats dropped", async () => { const a = { id: "A01", answer: "clear", why: "ok" }; const r = await runLive("suspicious", {}, { key: "k", model: "m", fetcher: reply({ answers: [a, a] }) }); assert.equal(r.answers.length, 1); });
test("a live answer in the wrong shape is refused", async () => { await assert.rejects(runLive("suspicious", {}, { key: "k", model: "m", fetcher: reply({ answers: [{ id: "A01", answer: "maybe", why: "" }] }) })); await assert.rejects(runLive("records", {}, { key: "k", model: "m", fetcher: reply({}, 500) })); });
