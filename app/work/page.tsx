import type { Metadata } from "next";
import Link from "next/link";
import { byRoom, VERDICT } from "@/lib/data";
export const metadata: Metadata = { title: "Kinds of work" };
export default function Page() {
  return (
    <div className="page">
      <h1>Twelve kinds of work</h1>
      <p className="lede">Sorted by how many more companies pay people for the work than build products for it.</p>
      <ul className="worklist">{byRoom.map((w) => <li key={w.slug}><div><h2><Link href={`/work/${w.slug}`}>{w.name}</Link></h2><p>{w.line}</p></div><p className={"verdict " + w.verdict}>{VERDICT[w.verdict].label}</p><p className="counts"><b>{w.hiring}</b> paying people<br /><b>{w.building}</b> building products</p></li>)}</ul>
    </div>
  );
}
