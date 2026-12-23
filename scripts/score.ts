/* Prints the scores the site shows. Run: npx tsx scripts/score.ts */
import { readFileSync } from "node:fs";
import { alertByRules, readByRules } from "../lib/baseline";
import { rulesPass } from "../lib/match";
import { scoreAlerts, scoreInvoices, scoreRecords } from "../lib/score";
const j = (f: string) => JSON.parse(readFileSync(new URL(`../data/tests/${f}.json`, import.meta.url), "utf8"));
const show = (n: string, { marks, ...r }: any) => console.log(n.padEnd(22), JSON.stringify(r), "not right:", Object.entries(marks).filter(([, m]) => m !== "right").map(([k, m]) => `${k}:${m}`).join(" ") || "none");
const rec = j("records"), rules = rulesPass(rec.payments, rec.invoices);
show("records rules only", scoreRecords(rules.decided, j("records.key")));
show("records rules + AI", scoreRecords([...rules.decided, ...j("records.run").answers], j("records.key")));
show("invoices rules only", scoreInvoices(j("invoices").documents.map(readByRules), j("invoices.key")));
show("invoices AI", scoreInvoices(j("invoices.run").answers, j("invoices.key")));
show("alerts rules only", scoreAlerts(j("suspicious").alerts.map(alertByRules), j("suspicious.key")));
show("alerts AI", scoreAlerts(j("suspicious.run").answers, j("suspicious.key")));
