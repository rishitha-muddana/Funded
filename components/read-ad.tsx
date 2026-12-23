"use client";
import Link from "next/link";
import { useState } from "react";
import { readAd, type Model, type Read } from "@/lib/reader";

const SAMPLE = `Operations Associate

About us
We're building an AI platform that helps restaurants manage their inventory.

What you'll do
Own the month-end close and prepare journal entries and account reconciliations.
Review vendor invoices and resolve billing errors with suppliers.
Respond to customer inquiries by phone and email.
Manage calendars and schedule appointments for the leadership team.

About you
2+ years of experience in an operations role.
Please send your resume as a PDF.`;
const SAY = { hiring: "Hiring someone to do it", building: "Building a product for it", neither: "Not really this kind of work" };

export function ReadAd({ names }: { names: Record<string, string> }) {
  const [text, setText] = useState(""), [out, setOut] = useState<{ read: Read[]; total: number } | null>(null), [busy, setBusy] = useState(false), [err, setErr] = useState("");
  async function go(t: string) {
    if (t.trim().length < 40) { setOut(null); setErr("Paste a few sentences from the ad first."); return; }
    setErr(""); setBusy(true);
    try { const m = (await import("@/data/reader.json")).default as unknown as Model; setOut(readAd(m, t)); } catch { setErr("The reader didn't load. Check your connection and try again."); }
    setBusy(false);
  }
  const found = out?.read.filter((r) => r.label !== "neither" || !r.sure) ?? [], dropped = out ? out.read.length - found.length : 0;
  return (
    <div className="reader">
      <form onSubmit={(e) => { e.preventDefault(); go(text); }}>
        <label htmlFor="ad">Job ad</label>
        <textarea id="ad" rows={16} value={text} maxLength={20000} onChange={(e) => setText(e.target.value)} placeholder="Paste the whole ad, including the duties." />
        <div className="run-bar"><button className="btn ink" disabled={busy}>Read this ad</button><button type="button" className="btn line" onClick={() => { setText(SAMPLE); go(SAMPLE); }}>Use an example</button></div>
        {err && <p role="alert" className="err">{err}</p>}
      </form>
      <div aria-live="polite" className="reader-out">
        {!out ? <p className="empty">The kinds of work in the ad will show up here, each with the sentence it came from.</p> : !found.length ? <p className="empty">None of our twelve kinds of work came up in these {out.total} sentences. Try pasting the part that lists the duties.</p> : <ul>{found.map((r, i) => (
          <li key={i} className={r.sure ? r.label : "unsure"}><h2><Link href={`/work/${r.work}`}>{names[r.work]}</Link></h2><blockquote>{r.sentence}</blockquote><p>{r.sure ? SAY[r.label] : `Not sure. Best guess: ${SAY[r.label].toLowerCase()}`}</p></li>))}</ul>}
        {dropped > 0 && <p className="small">{dropped === 1 ? "One sentence" : `${dropped} sentences`} mentioned the right words but weren't about the work.</p>}
      </div>
    </div>
  );
}
