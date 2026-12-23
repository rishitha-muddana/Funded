import records from "@/data/tests/records.json";
import recordsKey from "@/data/tests/records.key.json";
import recordsRun from "@/data/tests/records.run.json";
import invoices from "@/data/tests/invoices.json";
import invoicesKey from "@/data/tests/invoices.key.json";
import invoicesRun from "@/data/tests/invoices.run.json";
import suspicious from "@/data/tests/suspicious.json";
import suspiciousKey from "@/data/tests/suspicious.key.json";
import suspiciousRun from "@/data/tests/suspicious.run.json";
import { alertByRules, readByRules } from "./baseline";
import { rulesPass, type Decision } from "./match";
import { scoreAlerts, scoreInvoices, scoreRecords, type AlertAnswer, type AlertKey, type InvoiceAnswer, type InvoiceKey, type RecordKey } from "./score";

const rules = rulesPass(records.payments, records.invoices);
const recordAnswers = [...rules.decided, ...(recordsRun.answers as Decision[])];
const rec = scoreRecords(recordAnswers, recordsKey as RecordKey);
const handed = recordAnswers.filter((a) => a.answer === "person").length;
const inv = scoreInvoices(invoicesRun.answers as InvoiceAnswer[], invoicesKey as InvoiceKey);
const sus = scoreAlerts(suspiciousRun.answers as AlertAnswer[], suspiciousKey as AlertKey);
const susRules = scoreAlerts(suspicious.alerts.map(alertByRules), suspiciousKey as AlertKey);
const invRules = scoreInvoices(invoices.documents.map(readByRules), invoicesKey as InvoiceKey);

export const RESULTS = {
  records: { title: "Matching financial records", ask: "Can AI match 50 bank payments to the right invoices?", unit: "payments", total: rec.total, bar: { right: rec.right - handed, asked: rec.asked + handed, wrong: rec.wrong }, say: `Simple rules matched ${rules.decided.length}. The AI worked out ${rec.right - handed - rules.decided.length} more, including fees, split payments and swapped digits, and sent ${handed} it couldn't settle to a person.`, run: recordsRun },
  invoices: { title: "Reading invoices", ask: "Can AI read 12 invoices and catch the bad ones?", unit: "invoices", total: inv.total, bar: { right: inv.right, asked: inv.asked, wrong: inv.wrong }, say: `It read all ${inv.fieldsRight} of ${inv.fields} details correctly and held the 5 invoices that didn't match their orders. Simple rules read ${invRules.fieldsRight} of ${invRules.fields}.`, run: invoicesRun },
  suspicious: { title: "Reviewing suspicious payments", ask: "Can AI tell fraud from a normal Tuesday?", unit: "alerts", total: sus.total, bar: { right: sus.right, asked: sus.asked, wrong: sus.wrong }, say: `It missed ${sus.missed || "no"} frauds and raised ${sus.falseAlarms} false alarm. Simple rules got more right overall, ${susRules.right} to ${sus.right}, but missed ${susRules.missed} frauds and never asked for help.`, run: suspiciousRun },
};
