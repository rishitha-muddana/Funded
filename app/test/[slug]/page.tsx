import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TestRun } from "@/components/test-run";
import records from "@/data/tests/records.json";
import recordsKey from "@/data/tests/records.key.json";
import invoices from "@/data/tests/invoices.json";
import invoicesKey from "@/data/tests/invoices.key.json";
import suspicious from "@/data/tests/suspicious.json";
import suspiciousKey from "@/data/tests/suspicious.key.json";
import { TESTS, type TestName } from "@/lib/data";
import { RESULTS } from "@/lib/results";

type P = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => TESTS.map((slug) => ({ slug }));
export const dynamicParams = false;
export async function generateMetadata({ params }: P): Promise<Metadata> { return { title: RESULTS[(await params).slug as TestName]?.title }; }
const ASK = { records: "Each payment needs an invoice. Rules take the certain ones first, then the AI works through the rest.", invoices: "The AI reads each invoice, compares it with the order and decides whether to pay it.", suspicious: "The bank paused these payments. The AI decides which to let through, which to report, and when to call the customer." };

export default async function Page({ params }: P) {
  const t = (await params).slug as TestName;
  if (!TESTS.includes(t)) notFound();
  const r = RESULTS[t], data = { records: [records, recordsKey], invoices: [invoices, invoicesKey], suspicious: [suspicious, suspiciousKey] }[t];
  return (
    <div className="page wide">
      <nav className="tabs" aria-label="Tests">{TESTS.map((x) => <Link key={x} href={`/test/${x}`} aria-current={x === t ? "page" : undefined}>{RESULTS[x].title}</Link>)}</nav>
      <h1>{r.ask}</h1>
      <p className="lede">{ASK[t]}</p>
      <TestRun key={t} test={t} data={data[0]} answerKey={data[1]} run={r.run} live={!!process.env.ANTHROPIC_API_KEY} />
      <section className="fine"><h2>How far to trust this</h2>
        <p>This is a recorded run by {r.run.model} on December 22, 2026. It answered from the questions alone, and the answer key was opened afterwards. The records are invented, and the same model helped write the test, so treat a perfect score as a good sign and not as proof. <Link href="/how">Read how the tests were made</Link>.</p>
        <p><Link href={`/work/${t}`}>See the companies paying people to do this</Link></p>
      </section>
    </div>
  );
}
