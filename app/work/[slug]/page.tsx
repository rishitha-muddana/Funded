import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Quotes } from "@/components/quotes";
import { evidenceFor, TESTS, usd, VERDICT, workBy, works, type TestName } from "@/lib/data";
import { RESULTS } from "@/lib/results";

type P = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => works.map((w) => ({ slug: w.slug }));
export const dynamicParams = false;
export async function generateMetadata({ params }: P): Promise<Metadata> { return { title: workBy.get((await params).slug)?.name }; }

export default async function Page({ params }: P) {
  const w = workBy.get((await params).slug);
  if (!w) notFound();
  const v = VERDICT[w.verdict], test = TESTS.includes(w.slug as TestName) ? RESULTS[w.slug as TestName] : null;
  return (
    <div className="page">
      <p className="back"><Link href="/work">All kinds of work</Link></p>
      <h1>{w.name}</h1>
      <p className="lede">{w.line}</p>
      <div className="answer"><p className={"verdict " + w.verdict}>{v.label}</p><p>{v.say(w)}</p>
        {w.pay && w.pay.ads >= 5 && <p>In the {w.pay.ads} ads that show both pay and a list of duties, this work accounts for about {usd(w.pay.low)} to {usd(w.pay.high)} a year, if every listed duty takes equal time.</p>}
        <p className="small">Based only on the ads we read. A search for the words alone found {w.candidates} sentences, and {w.rejected} of them turned out to be about something else.</p>
      </div>
      {test && <div className="callout"><h2>{test.ask}</h2><p>{test.say}</p><Link className="btn ink" href={`/test/${w.slug}`}>See the test</Link></div>}
      <div className="sides">
        <section><h2>Paying people to do it</h2><p>{w.hiring} companies</p><Quotes side="hiring" items={evidenceFor(w.slug, "hiring")} /></section>
        <section><h2>Building a product for it</h2><p>{w.building} companies</p>{w.building ? <Quotes side="building" items={evidenceFor(w.slug, "building")} /> : <p className="empty">None in the ads we read. That may mean an opening, or that these startups don't post where we looked.</p>}</section>
      </div>
    </div>
  );
}
