"use client";
import { useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";

export type Line = { id: number; work: string; workName: string; text: string };
/* One real job ad that comes apart into the kinds of work inside it. */
export function Flyer({ title, company, date, href, lines, duties }: { title: string; company: string; date: string; href: string; lines: Line[]; duties: number }) {
  const [apart, setApart] = useState(false);
  const box = useRef<HTMLDivElement>(null), was = useRef(new Map<string, DOMRect>());
  const measure = () => { was.current = new Map([...box.current!.querySelectorAll<HTMLElement>("[data-line]")].map((n) => [n.dataset.line!, n.getBoundingClientRect()])); };
  useLayoutEffect(() => {
    if (!was.current.size || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    box.current!.querySelectorAll<HTMLElement>("[data-line]").forEach((n, i) => {
      const a = was.current.get(n.dataset.line!), b = n.getBoundingClientRect();
      if (a) n.animate([{ transform: `translate(${a.left - b.left}px, ${a.top - b.top}px) rotate(0deg)` }, { transform: `translate(${(a.left - b.left) * 0.3}px, ${(a.top - b.top) * 0.3 - 14}px) rotate(${i % 2 ? 2 : -2}deg)`, offset: 0.55 }, { transform: "none" }], { duration: 620, delay: i * 55, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" });
    });
  }, [apart]);
  const groups = [...new Map(lines.map((l) => [l.work, l.workName]))];
  return (
    <div className={"flyer" + (apart ? " apart" : "")} ref={box}>
      <div className="flyer-head">
        <h2>{title}</h2>
        <p>{company} posted this job on {date}.</p>
      </div>
      {!apart ? <ul className="flyer-lines">{lines.filter((l, i) => lines.findIndex((x) => x.text === l.text) === i).map((l) => <li key={l.id} data-line={l.text}>{l.text}</li>)}</ul>
        : <div className="piles">{groups.map(([w, name]) => <section key={w}><h3><Link href={`/work/${w}`}>{name}</Link></h3><ul>{lines.filter((l) => l.work === w).map((l) => <li key={l.id} data-line={l.text}>{l.text}</li>)}</ul></section>)}</div>}
      <div className="flyer-foot">
        <button className="btn ink" onClick={() => { measure(); setApart(!apart); }}>{apart ? "Put it back together" : "Take this job apart"}</button>
        <p aria-live="polite">{apart ? `One salary, ${groups.length} kinds of work.` : `One job title. ${duties} listed duties.`} <Link href={href}>See everything from {company}</Link></p>
      </div>
      <ul className="tear" aria-label="Kinds of work in this job">{groups.map(([w, name]) => <li key={w}><Link href={`/work/${w}`}>{name}</Link></li>)}<li className="gone" aria-hidden="true" /></ul>
    </div>
  );
}
