import Link from "next/link";
import { Flyer } from "@/components/flyer";
import { ScoreBar } from "@/components/bar";
import { Search } from "@/components/search";
import { Wall } from "@/components/wall";
import { adOf, byRoom, companyBy, evidenceFor, evidenceOf, nice, site, TESTS, workBy, works } from "@/lib/data";
import narration from "@/data/narration.json";
import { RESULTS } from "@/lib/results";

const base = process.env.NEXT_PUBLIC_BASE ?? "";

export default function Home() {
  const vise = evidenceOf("vise").filter((e) => e.side === "hiring" && adOf(e)?.title === "Accounting Lead");
  const ad = adOf(vise[0])!;
  const items = [...works.map((w) => ({ label: w.name, href: `/work/${w.slug}`, hint: "Kind of work" })), ...site.companies.filter((c) => c.ads.length).map((c) => ({ label: c.name, href: `/company/${c.slug}`, hint: "Company" }))];
  const strip = (w: string, side: "hiring" | "building") => evidenceFor(w, side).map((e) => ({ c: companyBy.get(e.company)!.name, q: e.quote }));
  return (
    <>
      <section className="hero">
        <div className="hero-words">
          <h1>Find work companies already pay for. See if AI can do it.</h1>
          <p>A job ad is a company naming a problem and setting aside money for it. Funded read {site.totals.ads.toLocaleString("en-US")} ads from 2025 to find the problems many companies share.</p>
          <Search items={items} />
          <a className="watch" href="#film">Watch the short film</a>
        </div>
        <Flyer title={ad.title} company="Vise" date={nice(ad.date)} href="/company/vise" duties={10} lines={vise.map((e) => ({ id: e.id, work: e.work, workName: workBy.get(e.work)!.name, text: e.quote }))} />
      </section>
      <section className="wall-band">
        <h2>Every strip is one company</h2>
        <p>Tall yellow means many companies hire people for the work. Long blue means startups got there first.</p>
        <Wall columns={byRoom.map((w) => ({ slug: w.slug, name: w.name, hiring: strip(w.slug, "hiring"), building: strip(w.slug, "building") }))} />
      </section>
      <section className="film" id="film">
        <div><h2>Funded in under a minute</h2><p>What it is, how it works and what it&apos;s for, using one real job ad from start to finish.</p>
          <details><summary>Read the narration</summary>{narration.map((p) => <p key={p}>{p}</p>)}</details></div>
        <video controls preload="none" poster={`${base}/poster.jpg`} playsInline><source src={`${base}/funded.mp4`} type="video/mp4" /><track kind="captions" src={`${base}/funded.vtt`} srcLang="en" label="English" /></video>
      </section>
      <section className="tests">
        <h2>Can AI do this?</h2>
        <p className="lede">Knowing the problem is half of it. We gave Claude three of these jobs with made-up records and marked its answers.</p>
        <ul>{TESTS.map((t) => <li key={t}><h3><Link href={`/test/${t}`}>{RESULTS[t].ask}</Link></h3><ScoreBar {...RESULTS[t].bar} /><p>{RESULTS[t].say}</p></li>)}</ul>
      </section>
    </>
  );
}
