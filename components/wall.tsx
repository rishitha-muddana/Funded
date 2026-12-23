"use client";
import Link from "next/link";
import { useRef, useState } from "react";

export type Strip = { c: string; q: string };
export type Column = { slug: string; name: string; hiring: Strip[]; building: Strip[] };
/* One strip per company. Yellow above the line pays people for the work, blue below sells a product for it. */
export function Wall({ columns }: { columns: Column[] }) {
  const [tip, setTip] = useState<{ x: number; y: number; s: Strip; side: string } | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const over = (e: React.PointerEvent) => {
    const t = (e.target as HTMLElement).closest<HTMLElement>("[data-s]");
    if (!t || e.pointerType === "touch") return setTip(null);
    const [c, side, i] = t.dataset.s!.split(":"), b = box.current!.getBoundingClientRect();
    const col = columns[+c];
    setTip({ x: Math.min(Math.max(e.clientX - b.left, 150), b.width - 150), y: t.getBoundingClientRect().top - b.top, s: (side === "h" ? col.hiring : col.building)[+i], side: side === "h" ? "is paying people for this" : "is building a product for this" });
  };
  return (
    <div className="wall" ref={box} onPointerMove={over} onPointerLeave={() => setTip(null)}>
      <ul className="legend"><li><i className="y" />A company paying people to do it</li><li><i className="b" />A company building a product for it</li></ul>
      <div className="cols">
        {columns.map((w, c) => (
          <Link key={w.slug} href={`/work/${w.slug}`} className="col" aria-label={`${w.name}: ${w.hiring.length} companies paying people, ${w.building.length} building products`}>
            <span className="pile up"><b>{w.hiring.length}</b>{w.hiring.map((s, i) => <i key={i} data-s={`${c}:h:${i}`} />)}</span>
            <span className="name">{w.name}</span>
            <span className="pile down">{w.building.map((s, i) => <i key={i} data-s={`${c}:b:${i}`} />)}<b>{w.building.length}</b></span>
          </Link>
        ))}
      </div>
      {tip && <div className="tip" style={{ left: tip.x, top: tip.y }}><strong>{tip.s.c}</strong> {tip.side}<q>{tip.s.q}</q></div>}
      <details className="as-table">
        <summary>Show this as a table</summary>
        <table><thead><tr><th>Kind of work</th><th>Paying people</th><th>Building products</th></tr></thead><tbody>{columns.map((w) => <tr key={w.slug}><td><Link href={`/work/${w.slug}`}>{w.name}</Link></td><td>{w.hiring.length}</td><td>{w.building.length}</td></tr>)}</tbody></table>
      </details>
    </div>
  );
}
