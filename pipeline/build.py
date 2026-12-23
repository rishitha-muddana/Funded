"""Raw ads + labels -> the data the site ships. Usage: python pipeline/build.py RAW_DIR"""
import collections, json, pathlib, re, sys
from config import PATTERN, WINDOW, WORK
from names import canon, slug
from text import duties, sentences, usd_year

ROOT = pathlib.Path(__file__).resolve().parent.parent
FEEDS = ("ashby", "greenhouse", "lever")


def load(raw):
    ads, stats = {}, {}
    hn = json.load(open(raw / "hn.json"))
    for r in hn:
        ads[r["id"]] = dict(id=r["id"], source="hacker_news", company=None, title=None, date=r["d"][:10], url=f"https://news.ycombinator.com/item?id={r['id']}", pay=None, text=r["txt"])
    stats["hacker_news"] = dict(checked=len(hn), kept=len(hn))
    for f in FEEDS:
        d = json.load(open(raw / f"{f}.json"))
        for r in d["rows"]:
            ads[r["id"]] = dict(id=r["id"], source=f, company=canon(r.get("co") or r["b"]), title=re.sub(r"\s+", " ", r["t"]).strip(), date=r["d"], url=r["url"], pay=usd_year(r["pay"]), text=r["txt"], place=r.get("loc") or "")
        stats[f] = dict(checked=d["seen"], boards=d["ok"], kept=len(d["rows"]))
    return ads, stats


def in_window(ads):
    bad = [a["id"] for a in ads.values() if not WINDOW[0] <= a["date"] <= WINDOW[1]]
    if bad:
        raise SystemExit(f"{len(bad)} ads fall outside {WINDOW}: {bad[:5]}")


def clip(s, n=230):
    if len(s) <= n:
        return s
    cut = s[:n].rsplit(" ", 1)[0].rstrip(",;:")
    return cut + "…"


def excerpt(s, work, n=230):
    """Keep the part of a long sentence that names the work."""
    if len(s) <= n:
        return s
    m = PATTERN[work].search(s)
    start = max(0, (m.start() if m else 0) - 90)
    if start:
        start = s.find(" ", start) + 1
    return ("…" if start else "") + clip(s[start:], n)


def share(ad, work, rejected):
    """How much of the listed work is this kind of work: (lines about it, lines listed)."""
    d = duties(ad["text"])
    if not d:
        return None
    hit = [x for x in d if PATTERN[work].search(x) and x[:80].lower() not in rejected]
    return (len(hit), len(d)) if hit else None


def verdict(h, b, th, tb):
    if h + b < 10:
        return "thin", None
    lift = ((h + 1) / (th + 12)) / ((b + 1) / (tb + 12))
    return ("open" if lift >= 1.5 else "crowded" if lift <= 0.67 else "contested"), round(lift, 2)


def main(raw):
    ads, stats = load(raw)
    in_window(ads)
    L = json.load(open(ROOT / "data/labels.json"))["labels"]
    # Every quoted sentence must really be in the ad it is credited to.
    norm = lambda s: re.sub(r"\W+", "", re.sub(r"https?://\S+|\[email\]|[\w.+-]+@[\w-]+\.[\w.]+", "", s).lower())
    texts = {i: norm(a["text"]) for i, a in ads.items()}
    missing = [l for l in L if l["label"] != "neither" and norm(l["sentence"])[:120] not in texts[l["ads"][0]]]
    if missing:
        raise SystemExit(f"{len(missing)} quotes are not in their ads, e.g. {missing[0]}")

    rejected = collections.defaultdict(set)
    for l in L:
        if l["label"] == "neither":
            rejected[l["work"]].add(l["sentence"][:80].lower())
    companies, evidence = {}, []
    def co(name):
        s = slug(name)
        return companies.setdefault(s, dict(slug=s, name=name, ads={}, adsRead=0))
    for a in ads.values():
        if a["company"]:
            co(a["company"])["adsRead"] += 1
    for n, l in enumerate(x for x in L if x["label"] != "neither"):
        c = co(l["company"])
        first = min((ads[i] for i in l["ads"]), key=lambda a: a["date"])
        for i in l["ads"]:
            a = ads[i]
            if i not in c["ads"]:
                c["ads"][i] = dict(id=i, title=a["title"] or "Hacker News hiring post", date=a["date"], url=a["url"], pay=a["pay"], source=a["source"], shares={})
                if a["source"] == "hacker_news":
                    c["adsRead"] += 1
            if l["label"] == "hiring" and a["title"]:
                sh = share(a, l["work"], rejected[l["work"]])
                if sh:
                    c["ads"][i]["shares"][l["work"]] = sh
        evidence.append(dict(id=n, work=l["work"], side=l["label"], company=c["slug"], ad=first["id"], ads=len(l["ads"]), date=first["date"], quote=excerpt(l["sentence"], l["work"])))

    side = lambda w, s: {e["company"] for e in evidence if e["work"] == w and e["side"] == s}
    th = sum(len(side(w, "hiring")) for w in WORK); tb = sum(len(side(w, "building")) for w in WORK)
    work = []
    for w, (name, line, _) in WORK.items():
        h, b = side(w, "hiring"), side(w, "building")
        v, lift = verdict(len(h), len(b), th, tb)
        paid = {}
        for c in companies.values():
            for a in c["ads"].values():
                if a["pay"] and w in a["shares"]:
                    k, n = a["shares"][w]
                    paid[a["id"]] = [a["pay"][0] * k / n, a["pay"][1] * k / n, k, n]
        months = collections.Counter(e["date"][:7] for e in evidence if e["work"] == w and e["side"] == "hiring")
        read = [l for l in L if l["work"] == w]
        work.append(dict(slug=w, name=name, line=line, hiring=len(h), building=len(b), verdict=v, lift=lift, candidates=len(read), rejected=sum(l["label"] == "neither" for l in read),
                         pay=dict(ads=len(paid), low=round(sum(p[0] for p in paid.values())), high=round(sum(p[1] for p in paid.values()))) if paid else None, months=dict(sorted(months.items()))))
    used = {e["company"] for e in evidence}
    comp = []
    for c in companies.values():
        if c["slug"] in used or c["adsRead"]:
            comp.append(dict(slug=c["slug"], name=c["name"], adsRead=c["adsRead"], ads=sorted(c["ads"].values(), key=lambda a: a["date"])))
    comp.sort(key=lambda c: c["name"].lower())
    out = dict(window=WINDOW, collected="2026-12-22", totals=dict(ads=len(ads), checked=sum(s["checked"] for s in stats.values()), sentences=len(L), evidence=len(evidence), companies=len(used), rejected=sum(l["label"] == "neither" for l in L)), sources=stats, work=work, companies=comp, evidence=evidence)
    json.dump(out, open(ROOT / "data/site.json", "w"), ensure_ascii=False, separators=(",", ":"))
    return out


if __name__ == "__main__":
    o = main(pathlib.Path(sys.argv[1]))
    print(o["totals"])
    for w in o["work"]:
        print(f"{w['slug']:12} hiring {w['hiring']:3} building {w['building']:3} lift {w['lift']} {w['verdict']:9} pay {w['pay']}")
