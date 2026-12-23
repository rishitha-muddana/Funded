"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { alertByRules, readByRules, type Alert } from "@/lib/baseline";
import { rulesPass, type Decision, type Invoice, type Payment } from "@/lib/match";
import { scoreAlerts, scoreInvoices, scoreRecords, type AlertAnswer, type InvoiceAnswer, type Mark } from "@/lib/score";
import { ScoreBar } from "./bar";

type Any = any; // eslint-disable-line
type Row = { id: string; by: "rules" | "ai"; said: string; why: string; mark: Mark; person: boolean };
const money = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD" });
const PROBLEM: Record<string, string> = { sum: "the sums are wrong", quantity: "billed for too many", price: "wrong price", duplicate: "already paid", bank: "new bank account" };

export function TestRun({ test, data, answerKey, run, live }: { test: "records" | "invoices" | "suspicious"; data: Any; answerKey: Any; run: Any; live: boolean }) {
  const [amounts, setAmounts] = useState<Record<string, number>>({});
  const [answers, setAnswers] = useState<{ list: Any[]; from: string }>({ list: run.answers, from: "recorded" });
  const [shown, setShown] = useState(0), [going, setGoing] = useState(false), [open, setOpen] = useState<string | null>(null), [note, setNote] = useState("");
  const listRef = useRef<HTMLOListElement>(null);

  const rows = useMemo<Row[]>(() => {
    if (test === "records") {
      const pays: Payment[] = data.payments.map((p: Payment) => ({ ...p, amount: amounts[p.id] ?? p.amount }));
      const { decided, left } = rulesPass(pays, data.invoices as Invoice[]);
      const by = new Map<string, Decision>(answers.list.map((a) => [a.id, a]));
      const taken = new Set(decided.flatMap((d) => d.invoices));
      const rest: Decision[] = left.map((p) => { const a = by.get(p.id); return a && !(p.id in amounts) && !a.invoices.some((i) => taken.has(i)) ? a : { id: p.id, answer: "person", invoices: [], by: "ai", why: p.id in amounts ? "You changed this amount, so the rules no longer recognise it. The recorded AI run never saw this version, so it goes to a person." : "No recorded answer fits, so it goes to a person." }; });
      const marks = scoreRecords([...decided, ...rest], answerKey).marks;
      return [...decided, ...rest].map((d) => ({ id: d.id, by: d.by, why: d.why, person: d.answer === "person", mark: marks[d.id], said: d.answer === "match" ? d.invoices.join(" + ") : d.answer === "none" ? "Not a customer payment" : "Ask a person" }));
    }
    if (test === "invoices") {
      const marks = scoreInvoices(answers.list as InvoiceAnswer[], answerKey).marks;
      return answers.list.map((a: InvoiceAnswer) => ({ id: a.id, by: "ai", why: a.why ?? "", person: false, mark: marks[a.id], said: a.decision === "pay" ? "Pay it" : `Hold it: ${PROBLEM[a.problem ?? ""] ?? "check it"}` }));
    }
    const marks = scoreAlerts(answers.list as AlertAnswer[], answerKey).marks;
    return answers.list.map((a: AlertAnswer) => ({ id: a.id, by: "ai", why: a.why ?? "", person: a.answer === "ask", mark: marks[a.id], said: a.answer === "clear" ? "Let it through" : a.answer === "report" ? "Report it" : "Ask a person" }));
  }, [test, data, answerKey, answers, amounts]);

  const base = useMemo(() => test === "records" ? scoreRecords(rulesPass(data.payments, data.invoices).decided, answerKey) : test === "invoices" ? scoreInvoices(data.documents.map(readByRules), answerKey) : scoreAlerts(data.alerts.map((a: Alert) => alertByRules(a)), answerKey), [test, data, answerKey]);

  useEffect(() => {
    if (!going) return;
    if (shown >= rows.length) { setGoing(false); return; }
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = setTimeout(() => { setShown((n) => n + 1); setOpen(rows[shown].id); }, calm ? 0 : rows[shown].by === "rules" ? 35 : 420);
    return () => clearTimeout(t);
  }, [going, shown, rows]);
  useEffect(() => { if (going && open) { const n = listRef.current?.querySelector<HTMLElement>(`[data-id="${open}"]`), l = listRef.current; if (n && l) l.scrollTo({ top: n.offsetTop - l.clientHeight / 2, behavior: "auto" }); } }, [open, going]);

  const done = new Map(rows.slice(0, shown).map((r) => [r.id, r]));
  const v = [...done.values()], count = { right: v.filter((r) => r.mark === "right" && !r.person).length, asked: v.filter((r) => r.person || r.mark === "asked").length, wrong: v.filter((r) => r.mark === "wrong").length };
  const finished = shown >= rows.length, sel = open ? done.get(open) : undefined, changed = Object.keys(amounts).length;
  const items: Any[] = test === "records" ? data.payments : test === "invoices" ? data.documents : data.alerts;
  const start = () => { setShown(0); setOpen(null); setGoing(true); };
  async function goLive() {
    setNote("The model is working on it. This can take up to a minute."); setAmounts({}); setShown(0); setOpen(null);
    try {
      const r = await fetch("/api/live", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ test }) }), j = await r.json();
      if (!r.ok) throw new Error(j.error);
      setAnswers({ list: j.answers.map((a: Any) => ({ ...a, by: "ai" })), from: j.model }); setNote(`Live answers from ${j.model} in ${(j.ms / 1000).toFixed(1)} seconds.`); setGoing(true);
    } catch (e) { setNote(e instanceof Error && e.message ? e.message : "The live run didn't finish."); }
  }

  return (
    <div className="run">
      <div className="run-bar">
        <button className="btn ink" onClick={start} disabled={going}>{shown ? "Run it again" : "Run the test"}</button>
        {!finished && <button className="btn line" onClick={() => { setGoing(false); setShown(rows.length); setOpen(open ?? rows.find((r) => r.by === "ai")!.id); }}>Show all answers</button>}
        {live && <button className="btn line" onClick={goLive} disabled={going}>Run it live</button>}
        <p aria-live="polite">{note || (going ? `${shown} of ${rows.length}` : finished ? `All ${rows.length} answered.` : `${rows.length} ${test === "records" ? "payments" : test === "invoices" ? "invoices" : "alerts"} waiting.`)}</p>
      </div>
      <div className="run-main">
        <ol className={"items " + test} ref={listRef} tabIndex={0} aria-label="Questions">
          {items.map((p) => { const d = done.get(p.id); return (
            <li key={p.id} data-id={p.id} className={(d ? "done " + (d.person ? "asked" : d.mark) : "") + (open === p.id ? " on" : "")}>
              {test === "records" ? <><span className="when">{p.date.slice(5).replace("-", "/")}</span><label><span className="sr">Amount of {p.id}</span><input type="number" step="0.01" min="0" disabled={going} value={amounts[p.id] ?? p.amount} onChange={(e) => { const n = Number(e.target.value); setAmounts((a) => { const c = { ...a }; if (n === p.amount) delete c[p.id]; else c[p.id] = n; return c; }); setOpen(p.id); }} /></label><button onClick={() => setOpen(p.id)}><span>{p.memo}</span></button></>
                : <button onClick={() => setOpen(p.id)}><span>{test === "invoices" ? firstLine(p.text) : `${p.customer}, ${p.profile.split(",")[0].toLowerCase()}`}</span>{test === "suspicious" && <em>{money(p.payment.amount)}</em>}</button>}
              <strong>{d ? d.said : ""}</strong>
            </li>); })}
        </ol>
        <aside className="why" aria-live={going ? "off" : "polite"}>
          {open ? <Detail test={test} item={items.find((i) => i.id === open)} data={data} /> : <p className="empty">{test === "records" ? "Run the test, or change any amount first to see what breaks." : "Run the test, or pick one to read it yourself first."}</p>}
          {sel && <div className={"said " + (sel.person ? "asked" : sel.mark)}><p><b>{sel.said}</b> <span>{sel.by === "rules" ? "Decided by a rule" : "Decided by the AI"}</span></p><p>{sel.why}</p>{!(sel.id in amounts) && <p className="mark-line">{sel.mark === "right" ? "Correct." : sel.mark === "wrong" ? `Wrong. ${truth(test, answerKey[sel.id])}` : `It asked for help. ${truth(test, answerKey[sel.id])}`}</p>}</div>}
        </aside>
      </div>
      <div className="run-score"><ScoreBar {...count} />
        {finished && <p>{changed ? `You changed ${changed === 1 ? "one amount" : `${changed} amounts`}. ` : ""}{test === "records" ? `Rules alone settled ${base.right} and left ${base.total - base.right}.` : test === "invoices" ? `Simple rules read ${(base as Any).fieldsRight} of ${(base as Any).fields} details and couldn't make a decision on any.` : `Simple rules got ${base.right} right and ${base.wrong} wrong, missed ${(base as Any).missed} frauds, and never asked for help.`}</p>}
        {changed > 0 && <button className="btn line" onClick={() => setAmounts({})}>Undo my changes</button>}
      </div>
    </div>
  );
}

const firstLine = (t: string) => t.match(/^From: (.+)$/m)?.[1] ?? t.match(/Thanks as ever, (.+)$/m)?.[1] ?? t.split("\n")[0].toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase());
const truth = (test: string, k: Any) => test === "suspicious" ? (k.answer === "report" ? "This one was fraud." : "This one was genuine.") : test === "records" ? (k.invoices.length ? `The answer was ${k.invoices.join(" + ")}.` : "") : k.decision === "pay" ? "It was fine to pay." : `The problem: ${PROBLEM[k.problem]}.`;

function Detail({ test, item, data }: { test: string; item: Any; data: Any }) {
  if (test === "invoices") { const o = data.orders.find((x: Any) => item.text.includes(x.po.slice(3))); return <><pre className="doc" tabIndex={0}>{item.text}</pre>{o && <div className="order"><h3>The order, {o.po}</h3><ul>{o.lines.map((l: Any) => <li key={l.item}>{l.qty} of {l.item} at {money(l.price)}</li>)}</ul><p>Bank account on file {o.bankOnFile}</p></div>}</>; }
  if (test === "suspicious") return <div className="case"><h3>{item.customer}</h3><p>{item.profile}</p><dl><dt>Payment</dt><dd>{money(item.payment.amount)} at {item.payment.at}</dd><dt>They usually send</dt><dd>{money(item.payment.usual)}</dd><dt>To</dt><dd>{item.payment.to}</dd></dl><ul>{item.clues.map((c: string) => <li key={c}>{c}</li>)}</ul></div>;
  const word = item.memo.match(/[A-Z]{4,}/g)?.filter((w: string) => !["WIRE", "INTL", "CARD", "PAYOUT", "CHECK", "DEPOSIT"].includes(w)) ?? [];
  const near = data.invoices.filter((i: Any) => item.memo.includes(i.id.slice(4)) || Math.abs(i.amount - item.amount) < 0.01 || word.some((w: string) => w.length > 3 && i.customer.toUpperCase().includes(w))).slice(0, 7);
  return <div className="case"><h3>{money(item.amount)}</h3><p>{item.memo}, received {item.date}</p>{near.length > 0 && <><h4>Invoices that might fit</h4><table><tbody>{near.map((i: Any) => <tr key={i.id}><td>{i.id}</td><td>{i.customer}</td><td>{money(i.amount)}</td></tr>)}</tbody></table></>}</div>;
}
