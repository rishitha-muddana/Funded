import Link from "next/link";
import { adOf, companyBy, nice, SOURCE, type Evidence } from "@/lib/data";
export function Quotes({ items, side }: { items: Evidence[]; side: "hiring" | "building" }) {
  return (
    <ul className={"quotes " + side}>
      {items.map((e) => { const ad = adOf(e)!; return (
        <li key={e.id}><h3><Link href={`/company/${e.company}`}>{companyBy.get(e.company)!.name}</Link></h3><blockquote>{e.quote}</blockquote><p><a href={ad.url} rel="noreferrer nofollow">{ad.source === "hacker_news" ? "Hiring post on Hacker News" : ad.title}</a>, {nice(e.date)}</p></li>
      ); })}
    </ul>
  );
}
