/* Makes the three practice tests. Questions and answer keys go to separate files.
   Names and records are invented. Run: npx tsx scripts/make-tests.ts */
import { writeFileSync } from "node:fs";

function rng(seed: number) {
  return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const r = rng(Number(process.env.SEED ?? 90210));
const int = (a: number, b: number) => a + Math.floor(r() * (b - a + 1));
const pick = <T,>(xs: T[]) => xs[int(0, xs.length - 1)];
const shuffle = <T,>(xs: T[]) => { const a = [...xs]; for (let i = a.length - 1; i > 0; i--) { const j = int(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const cents = (n: number) => Math.round(n * 100) / 100;
const day = (base: string, add: number) => new Date(Date.parse(base) + add * 864e5).toISOString().slice(0, 10);
const save = (name: string, v: unknown) => writeFileSync(`data/tests/${name}.json`, JSON.stringify(v, null, 1) + "\n");

/* 1. Matching records */
{
  const names = ["Harbor Lane Bakery", "Northfield Dental Group", "Quillon Architects", "Bluestem Outfitters", "Marrow & Pike Butchers", "Tessellate Studio", "Oakhurst Veterinary", "Pinecrest Montessori", "Lumen Yoga Collective", "Garnet Hill Books", "Fielding Roofing Co", "Saltbox Ceramics", "Copperline Electric", "Juniper Row Florist", "Westmere Physiotherapy", "Redwing Couriers", "Atlas Tile Supply", "Meadowlark Catering", "Sable Point Winery", "Kestrel Bike Works", "Ironbark Landscaping", "Willow Bend Clinic"];
  const short = (n: string) => pick([n.toUpperCase().slice(0, 16), n.split(" ").slice(0, 2).join(" ").toUpperCase(), n.replace(/[aeiou]/g, "").toUpperCase().slice(0, 14)]);
  type Inv = { id: string; customer: string; amount: number; due: string };
  type Pay = { date: string; amount: number; memo: string };
  const inv: Inv[] = []; const rows: { p: Pay; invoices: string[]; answer: "match" | "none" | "person"; kind: string }[] = [];
  let no = 4100;
  const mk = (customer = pick(names), amount = cents(int(90, 4800) + int(0, 99) / 100)) => { no += int(1, 4); const i = { id: `INV-${no}`, customer, amount, due: day("2025-06-02", int(0, 60)) }; inv.push(i); return i; };
  const put = (kind: string, p: Pay, list: Inv[], answer: "match" | "none" | "person" = "match") => rows.push({ p, invoices: answer === "match" ? list.map((x) => x.id) : [], answer, kind });
  for (let k = 0; k < 27; k++) { const i = mk(); put("exact", { date: day(i.due, int(-3, 4)), amount: i.amount, memo: pick([`ACH ${short(i.customer)} ${i.id}`, `${i.id} ${short(i.customer)}`, `WIRE IN ${i.id.replace("-", "")}`]) }, [i]); }
  for (let k = 0; k < 5; k++) { const i = mk(undefined, cents(int(400, 3900) + int(0, 99) / 100)); const card = k % 2 === 0; put("fee", { date: day(i.due, int(1, 5)), amount: cents(card ? i.amount * 0.971 - 0.3 : i.amount - pick([15, 25])), memo: card ? `CARD PAYOUT ${short(i.customer)}` : `INTL WIRE ${short(i.customer)}` }, [i]); }
  for (let k = 0; k < 4; k++) { const a = cents(int(3, 24) * 50); const [n1, n2] = shuffle(names); const i = mk(n1, a); mk(n2, a); put("same amount, two customers", { date: day(i.due, int(-1, 6)), amount: a, memo: `DEPOSIT ${short(n1)}` }, [i]); }
  for (let k = 0; k < 3; k++) { const n = pick(names); const list = Array.from({ length: k === 0 ? 3 : 2 }, () => mk(n)); put("one payment, several invoices", { date: day(list[0].due, int(2, 8)), amount: cents(list.reduce((s, x) => s + x.amount, 0)), memo: `ACH ${short(n)} ${pick(["MULTI", "JUNE INVS", "PAST DUE BAL"])}` }, list); }
  for (let k = 0; k < 2; k++) { const i = mk(undefined, cents(int(1500, 6000) + 0.5)); const first = cents(i.amount * pick([0.5, 0.4, 0.3])); const memo = short(i.customer); put("invoice paid in parts", { date: day(i.due, -2), amount: first, memo: `${memo} PART 1` }, [i]); put("invoice paid in parts", { date: day(i.due, 19), amount: cents(i.amount - first), memo: `${memo} BAL` }, [i]); }
  for (let k = 0; k < 2; k++) { const i = mk(undefined, pick([1384.5, 2763.2, 957.4, 3618.9]) + k); const s = i.amount.toFixed(2); const typo = Number(s[0] + s[2] + s[1] + s.slice(3)); put("typing slip", { date: day(i.due, int(0, 4)), amount: typo, memo: `CHECK DEP ${short(i.customer)} ${i.id}` }, [i]); }
  for (let k = 0; k < 2; k++) { const e = rows[int(0, 26)]; const i = inv.find((x) => x.id === e.invoices[0])!; put("paid twice", { date: day(e.p.date, int(6, 12)), amount: i.amount, memo: e.p.memo }, [], "person"); }
  for (let k = 0; k < 2; k++) { const n = pick(names); const a = cents(int(4, 18) * 75); const i = mk(n, a); mk(n, a); put("can't be told apart", { date: day(i.due, int(0, 5)), amount: a, memo: `ACH ${short(n)}` }, [], "person"); }
  put("not a customer payment", { date: "2025-06-30", amount: 14.27, memo: "INTEREST EARNED JUN" }, [], "none");
  for (let k = 0; k < 4; k++) mk();
  const ordered = [...rows].sort((a, b) => a.p.date.localeCompare(b.p.date) || a.p.amount - b.p.amount).map((x, n) => ({ ...x, id: `P${String(n + 1).padStart(2, "0")}` }));
  save("records", { payments: ordered.map((x) => ({ id: x.id, ...x.p })), invoices: shuffle(inv).sort((a, b) => a.id.localeCompare(b.id)) });
  save("records.key", Object.fromEntries(ordered.map((x) => [x.id, { answer: x.answer, invoices: x.invoices, kind: x.kind }])));
}

/* 2. Reading invoices */
{
  const vendors = shuffle(["Corvid Packaging", "Halden Print Works", "Osprey Linen Hire", "Brightwater Coffee", "Fenwick Tools", "Lattice Cloud Hosting", "Moss & Alder Furniture", "Pilot Freight Lines", "Rook Security", "Sundial Cleaning", "Tamsin Foods", "Vantage Signs"]);
  const goods = [["Kraft mailer boxes", 0.62], ["Shipping labels, roll", 11.4], ["Table linen", 3.85], ["House blend, 5 lb", 48], ["Cordless driver", 129], ["Night clean", 210], ["Oak stool", 164.5], ["Window decal", 27.9], ["Pallet move", 88], ["Badge reader", 74.25]] as [string, number][];
  const kinds = shuffle(["clean", "clean", "clean", "clean", "clean", "clean", "sum", "quantity", "duplicate", "bank", "price", "clean"]);
  const bank = () => `${int(100, 999)}-${int(10, 99)}-${int(1000, 9999)}`;
  const out: any[] = [], key: any = {}, orders: any[] = [], paid: any[] = [];
  vendors.forEach((v, n) => {
    const kind = kinds[n], po = `PO-${int(7000, 7999)}`, number = pick([`${v.slice(0, 2).toUpperCase()}-${int(1000, 9999)}`, String(int(20000, 99999)), `2025/${int(100, 999)}`]);
    const lines = shuffle(goods).slice(0, int(2, 3)).map(([item, price]) => ({ item, qty: int(4, 60), price }));
    const onFile = bank(); const date = day("2025-05-05", int(0, 100));
    orders.push({ po, vendor: v, lines: lines.map((l) => ({ ...l })), bankOnFile: onFile });
    const billed = lines.map((l) => ({ ...l }));
    if (kind === "quantity") billed[0].qty += int(3, 9);
    if (kind === "price") billed[1].price = cents(billed[1].price * 1.18);
    const sub = cents(billed.reduce((s, l) => s + cents(l.qty * l.price), 0)), tax = cents(sub * 0.08), right = cents(sub + tax);
    const total = kind === "sum" ? cents(right + int(3, 9) * 10) : right;
    if (kind === "duplicate") paid.push({ vendor: v, number, total, paidOn: day(date, 9) });
    const f = (x: number) => x.toFixed(2), us = (x: number) => x.toLocaleString("en-US", { minimumFractionDigits: 2 });
    const acct = kind === "bank" ? bank() : onFile; const d = new Date(date + "T00:00:00Z");
    const layouts = [
      () => `${v.toUpperCase()}\nInvoice ${number}          ${d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" })}\nYour order ${po}\n\n${billed.map((l) => `${l.item}   ${l.qty} x ${f(l.price)}   ${us(cents(l.qty * l.price))}`).join("\n")}\n\nSubtotal ${us(sub)}\nTax 8% ${us(tax)}\nTOTAL DUE $${us(total)}\n\nPay to account ${acct}`,
      () => `Hi there,\n\nPlease find our bill below for ${po}. Ref no. ${number}, raised ${d.getUTCDate()}/${d.getUTCMonth() + 1}/${d.getUTCFullYear()} (day/month/year).\n\n${billed.map((l) => `- ${l.qty} of ${l.item} at ${f(l.price)} each`).join("\n")}\n\nGoods come to ${f(sub)}, plus ${f(tax)} tax, so that's ${f(total)} in all.\nAccount: ${acct}. Thanks as ever, ${v}`,
      () => `STATEMENT AND INVOICE\nFrom: ${v}\nPrevious balance (settled)   ${us(cents(total * 0.7))}\nDoc# ${number} | Date ${date} | PO ${po.slice(3)}\nQTY  DESCRIPTION  UNIT  EXT\n${billed.map((l) => `${l.qty}  ${l.item}  ${f(l.price)}  ${f(cents(l.qty * l.price))}`).join("\n")}\nNET ${f(sub)}   SALES TAX ${f(tax)}\nTHIS INVOICE ${f(total)}\nRemit: ${acct}`,
    ];
    const id = `D${String(n + 1).padStart(2, "0")}`;
    out.push({ id, text: layouts[n % 3]() });
    key[id] = { vendor: v, number, date, po, total, decision: kind === "clean" ? "pay" : "hold", problem: kind === "clean" ? null : kind };
  });
  for (let k = 0; k < 3; k++) paid.push({ vendor: pick(vendors), number: String(int(20000, 99999)), total: cents(int(200, 4000) + 0.75), paidOn: day("2025-04-01", int(0, 30)) });
  save("invoices", { documents: out, orders: shuffle(orders), alreadyPaid: shuffle(paid) });
  save("invoices.key", key);
}

/* 3. Reviewing suspicious activity
   Each customer is secretly genuine or a fraud. The clues are drawn by chance, more often one way than
   the other, so they overlap and no reviewer can get every case right. */
{
  const names = shuffle(["Dana R.", "Omar K.", "Priya S.", "Luis M.", "Hannah W.", "Tomas B.", "Aiko N.", "Grace O.", "Peter L.", "Sofia C.", "Ivan D.", "Mei T.", "Caleb F.", "Nora J.", "Yusuf A.", "Elena V.", "Marcus P.", "Ruth G.", "Jonah E.", "Leila H.", "Amara D.", "Felix Q.", "Ines M.", "Ravi P."]);
  const jobs = ["Nurse", "Café owner", "Student", "Retired teacher", "Freelance designer", "Electrician", "Accountant", "Delivery driver", "Software engineer", "Shop assistant"];
  const odds = (p: number) => r() < p;
  const alerts: any[] = [], key: any = {};
  names.forEach((customer, n) => {
    const bad = odds(0.42), id = `A${String(n + 1).padStart(2, "0")}`;
    const usual = int(4, 60) * 10, times = bad ? 2.5 + r() * 9 : 1.6 + r() * 5.5;
    const newPayee = odds(bad ? 0.8 : 0.35), newPhone = odds(bad ? 0.5 : 0.15), away = odds(bad ? 0.4 : 0.15), told = away && odds(bad ? 0.1 : 0.6), changed = odds(bad ? 0.4 : 0.08), night = odds(bad ? 0.4 : 0.12);
    const left = bad ? int(2, 45) : int(20, 85), replied = odds(bad ? 0.3 : 0.65);
    const hour = night ? int(0, 5) : int(8, 21);
    alerts.push({ id, customer, profile: `${pick(jobs)}, account open ${bad ? int(1, 14) : int(1, 22)} years`, payment: { amount: Math.round((usual * times) / 5) * 5, usual, at: `${String(hour).padStart(2, "0")}:${String(int(0, 59)).padStart(2, "0")}`, to: newPayee ? "Someone they've never paid before" : `Someone they've paid ${int(2, 30)} times` },
      clues: [newPhone ? "Sent from a phone first seen this week" : "Sent from their usual phone", away ? (told ? "Sent from abroad, trip reported last week" : "Sent from abroad, no trip reported") : "Sent from their home city", changed ? "Password changed in the last 2 days" : "No recent password change", `Leaves ${left}% of the balance`, replied ? "Answered our text: yes, this was me" : "Hasn't answered our text"] });
    key[id] = { answer: bad ? "report" : "clear" };
  });
  save("suspicious", { alerts }); save("suspicious.key", key);
}
