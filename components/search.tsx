"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useMemo, useState } from "react";

export type Item = { label: string; href: string; hint: string };
export function Search({ items }: { items: Item[] }) {
  const [q, setQ] = useState(""), [open, setOpen] = useState(false), [at, setAt] = useState(0);
  const router = useRouter(), id = useId();
  const hits = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return [];
    const score = (l: string) => (l.startsWith(s) ? 0 : l.split(/\W+/).some((w) => w.startsWith(s)) ? 1 : l.includes(s) ? 2 : 9);
    return items.map((i) => [score(i.label.toLowerCase()), i] as const).filter(([n]) => n < 9).sort((a, b) => a[0] - b[0]).slice(0, 7).map(([, i]) => i);
  }, [q, items]);
  const none = q.trim().length > 1 && !hits.length;
  const go = (i?: Item) => i && router.push(i.href);
  return (
    <form className="search" role="search" onSubmit={(e) => { e.preventDefault(); go(hits[at] ?? hits[0]); }}>
      <label htmlFor={id}>Look up a company or a kind of work</label>
      <div className="search-row">
        <input id={id} value={q} placeholder="Try Vise, DoorDash or invoices" autoComplete="off" role="combobox" aria-expanded={open && hits.length > 0} aria-controls={id + "l"} aria-activedescendant={open && hits[at] ? `${id}-${at}` : undefined}
          onChange={(e) => { setQ(e.target.value); setAt(0); setOpen(true); }} onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 120)}
          onKeyDown={(e) => { if (e.key === "ArrowDown") { e.preventDefault(); setAt((n) => Math.min(n + 1, hits.length - 1)); } if (e.key === "ArrowUp") { e.preventDefault(); setAt((n) => Math.max(0, n - 1)); } if (e.key === "Escape") setOpen(false); }} />
        <button className="btn paper">Look up</button>
      </div>
      <ul id={id + "l"} role="listbox" hidden={!open || !hits.length}>
        {hits.map((h, i) => <li key={h.href} id={`${id}-${i}`} role="option" aria-selected={i === at} onMouseDown={() => go(h)} onMouseEnter={() => setAt(i)}><span>{h.label}</span><small>{h.hint}</small></li>)}
      </ul>
      <p className="search-none" aria-live="polite">{none && <>Nothing by that name in our 2025 ads. <Link href="/read">Paste one of their job ads</Link> and we'll read it.</>}</p>
    </form>
  );
}
