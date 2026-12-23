import { NextResponse } from "next/server";
import records from "@/data/tests/records.json";
import invoices from "@/data/tests/invoices.json";
import suspicious from "@/data/tests/suspicious.json";
import { TESTS, type TestName } from "@/lib/data";
import { rulesPass } from "@/lib/match";
import { runLive } from "@/lib/live";

export const maxDuration = 60;
/* Per server instance. Set a spending limit on the key too. */
let day = "", used = 0;

export async function POST(req: Request) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return NextResponse.json({ error: "Live runs are off on this site." }, { status: 503 });
  const test = (await req.json().catch(() => null))?.test as TestName;
  if (!TESTS.includes(test)) return NextResponse.json({ error: "Unknown test." }, { status: 400 });
  const today = new Date().toISOString().slice(0, 10);
  if (day !== today) { day = today; used = 0; }
  if (used >= Number(process.env.LIVE_RUNS_PER_DAY ?? 40)) return NextResponse.json({ error: "Today's live runs are used up. The recorded run is below." }, { status: 429 });
  used++;
  const { decided, left } = rulesPass(records.payments, records.invoices);
  const questions = test === "records" ? { payments: left, invoices: records.invoices, alreadyMatched: decided.map((d) => ({ payment: d.id, invoices: d.invoices })) } : test === "invoices" ? invoices : suspicious;
  const model = process.env.LIVE_MODEL ?? "claude-haiku-5-5", t = Date.now();
  try {
    const { answers, usage } = await runLive(test, questions, { key, model });
    return NextResponse.json({ answers, model, ms: Date.now() - t, tokens: usage.input_tokens + usage.output_tokens });
  } catch (e) {
    console.error("live run failed", e);
    return NextResponse.json({ error: "The live run didn't finish. Try again, or use the recorded run." }, { status: 502 });
  }
}
