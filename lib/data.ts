import raw from "@/data/site.json";

export type Verdict = "open" | "contested" | "crowded" | "thin";
export type Work = { slug: string; name: string; line: string; hiring: number; building: number; verdict: Verdict; lift: number | null; candidates: number; rejected: number; pay: { ads: number; low: number; high: number } | null };
export type Evidence = { id: number; work: string; side: "hiring" | "building"; company: string; ad: string; ads: number; date: string; quote: string };
export type Ad = { id: string; title: string; date: string; url: string; pay: [number, number] | null; source: string; shares: Record<string, [number, number]> };
export type Company = { slug: string; name: string; adsRead: number; ads: Ad[] };
type Site = { window: [string, string]; collected: string; totals: { ads: number; checked: number; sentences: number; evidence: number; companies: number; rejected: number }; sources: Record<string, { checked: number; kept: number; boards?: number }>; work: Work[]; companies: Company[]; evidence: Evidence[] };

export const site = raw as unknown as Site;
export const works = site.work;
export const workBy = new Map(works.map((w) => [w.slug, w]));
export const companyBy = new Map(site.companies.map((c) => [c.slug, c]));
export const TESTS = ["records", "invoices", "suspicious"] as const;
export type TestName = (typeof TESTS)[number];

/* Most room first. Ties go to the kind of work with more companies hiring. */
export const byRoom = [...works].sort((a, b) => b.hiring - b.building - (a.hiring - a.building) || b.hiring - a.hiring);

const uniqueBy = <T, K>(xs: T[], f: (x: T) => K) => { const m = new Map<K, T>(); for (const x of xs) if (!m.has(f(x))) m.set(f(x), x); return [...m.values()]; };
/* One quote per company: the fullest one, since some ads only give a job title. */
export const evidenceFor = (work: string, side: Evidence["side"]) => uniqueBy(site.evidence.filter((e) => e.work === work && e.side === side).sort((a, b) => b.quote.length - a.quote.length), (e) => e.company).sort((a, b) => a.company.localeCompare(b.company));
export const evidenceOf = (company: string) => site.evidence.filter((e) => e.company === company);
export const adOf = (e: Evidence) => companyBy.get(e.company)?.ads.find((a) => a.id === e.ad);

export const VERDICT: Record<Verdict, { label: string; say: (w: Work) => string }> = {
  open: { label: "Room to build", say: (w) => `${w.hiring} companies are paying people to do this. ${w.building === 0 ? "We found nobody" : `We found only ${w.building}`} building a product for it.` },
  contested: { label: "Contested", say: (w) => `${w.hiring} companies are paying people to do this, and ${w.building} are already building products for it.` },
  crowded: { label: "Crowded", say: (w) => `${w.building} companies are already building products for this. We found ${w.hiring} still hiring people to do it.` },
  thin: { label: "Too few ads to say", say: (w) => `Only ${w.hiring + w.building} companies came up, which isn't enough to call it either way.` },
};
export const usd = (n: number) => "$" + (n >= 1000 ? `${Math.round(n / 1000)},000` : Math.round(n)).toString();
export const nice = (d: string) => new Date(d + "T00:00:00Z").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
export const SOURCE: Record<string, string> = { hacker_news: "Hacker News", ashby: "company job page", greenhouse: "company job page", lever: "company job page" };
