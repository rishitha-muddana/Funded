import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { companyBy, evidenceOf, nice, site, usd, VERDICT, workBy, works } from "@/lib/data";

type P = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => site.companies.filter((c) => c.ads.length).map((c) => ({ slug: c.slug }));
export const dynamicParams = false;
export async function generateMetadata({ params }: P): Promise<Metadata> { return { title: companyBy.get((await params).slug)?.name }; }

export default async function Page({ params }: P) {
  const c = companyBy.get((await params).slug);
  if (!c?.ads.length) notFound();
  const ev = evidenceOf(c.slug), hiring = works.filter((w) => ev.some((e) => e.work === w.slug && e.side === "hiring")), building = works.filter((w) => ev.some((e) => e.work === w.slug && e.side === "building"));
  const priced = c.ads.filter((a) => a.pay && Object.keys(a.shares).length);
  const list = (xs: typeof works) => new Intl.ListFormat("en").format(xs.map((w) => w.name.toLowerCase()));
  return (
    <div className="page">
      <h1>{c.name}</h1>
      <p className="lede">{hiring.length > 0 && <>In 2025 they advertised for people to help with {list(hiring)}. </>}{building.length > 0 && <>They {hiring.length ? "also build" : "build"} a product for {list(building)}. </>}</p>
      <p className="small">We read {c.adsRead} {c.adsRead === 1 ? "ad" : "ads"} from them. A company's full hiring picture may be larger.</p>
      <div className="groups">{[...hiring.map((w) => [w, "hiring"] as const), ...building.map((w) => [w, "building"] as const)].map(([w, side]) => (
        <section key={w.slug + side} className={"group " + side}>
          <h2><Link href={`/work/${w.slug}`}>{w.name}</Link></h2>
          <p>{side === "hiring" ? "Paying people to do it" : "Building a product for it"}. {VERDICT[w.verdict].label} overall.</p>
          <ul>{ev.filter((e) => e.work === w.slug && e.side === side).map((e) => { const ad = c.ads.find((a) => a.id === e.ad)!; return <li key={e.id}><blockquote>{e.quote}</blockquote><p><a href={ad.url} rel="noreferrer nofollow">{ad.title}</a>, {nice(e.date)}</p></li>; })}</ul>
        </section>))}</div>
      {priced.length > 0 && <section className="payroll"><h2>What the pay suggests</h2><p>These ads list both pay and duties. The last column assumes every duty takes equal time, which is a rough guess.</p>
        <div className="scroll"><table><thead><tr><th>Job</th><th>Pay a year</th><th>Kind of work</th><th>Duties about it</th><th>Pay for that part</th></tr></thead><tbody>{priced.flatMap((a) => Object.entries(a.shares).map(([w, [k, n]]) => <tr key={a.id + w}><td><a href={a.url} rel="noreferrer nofollow">{a.title}</a></td><td>{usd(a.pay![0])} to {usd(a.pay![1])}</td><td>{workBy.get(w)!.name}</td><td>{k} of {n}</td><td>{usd((a.pay![0] * k) / n)} to {usd((a.pay![1] * k) / n)}</td></tr>))}</tbody></table></div></section>}
    </div>
  );
}
