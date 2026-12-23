"""Collect job ads from public feeds, keeping only the dates in config.WINDOW.
Usage: python pipeline/collect.py RAW_DIR

Sources: the Hacker News search API, and the job feeds that Greenhouse, Ashby and Lever publish for anyone to read.
Company pages only list ads that are still open, so running this later finds fewer 2025 ads than we did on
December 22, 2026. Raw ads stay in RAW_DIR and are never committed."""
import calendar, datetime as dt, html, json, pathlib, re, sys, time, urllib.error, urllib.parse, urllib.request
from config import WINDOW

BOARDS = json.load(open(pathlib.Path(__file__).parent / "boards.json"))
AGENT = "funded-research (github.com/rishitha-muddana)"


def keep(day):
    return bool(day) and WINDOW[0] <= day[:10] <= WINDOW[1]


def get(url, tries=3):
    for n in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": AGENT}), timeout=30) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:
            if e.code == 404: return None
            if n == tries - 1: raise
        except (urllib.error.URLError, TimeoutError):
            if n == tries - 1: raise
        time.sleep(2 ** n)


def plain(s):
    s = html.unescape(s or "")
    s = re.sub(r"</(p|li|h\d|div|ul|ol|tr)>|<br\s*/?>|<p>", "\n", s, flags=re.I)
    s = html.unescape(re.sub(r"<[^>]+>", " ", s))
    return re.sub(r"\n\s*\n+", "\n", re.sub(r"[ \t\u00a0]+", " ", s)).strip()


def hacker_news():
    ts = [calendar.timegm(dt.date.fromisoformat(d).timetuple()) for d in WINDOW]
    base = "https://hn.algolia.com/api/v1/search_by_date?"
    q = urllib.parse.urlencode(dict(tags="story,author_whoishiring", hitsPerPage=100, numericFilters=f"created_at_i>={ts[0]},created_at_i<{ts[1] + 86400}"))
    out = []
    for story in get(base + q)["hits"]:
        if "who is hiring" not in story["title"].lower(): continue
        page, pages = 0, 1
        while page < pages:
            r = get(base + urllib.parse.urlencode(dict(tags=f"comment,story_{story['objectID']}", hitsPerPage=1000, page=page)))
            pages, page = r["nbPages"], page + 1
            out += [dict(id=c["objectID"], d=c["created_at"], txt=plain(c["comment_text"])) for c in r["hits"] if str(c["parent_id"]) == story["objectID"] and c.get("comment_text") and keep(c["created_at"])]
    return out


def greenhouse(b):
    r = get(f"https://boards-api.greenhouse.io/v1/boards/{b}/jobs?content=true&pay_transparency=true")
    if r is None: return None
    rows, seen = [], set()
    for x in r["jobs"]:
        k = x.get("internal_job_id") or x["id"]
        if not keep(x.get("first_published")) or k in seen: continue
        seen.add(k); p = next((q for q in x.get("pay_input_ranges") or [] if q["min_cents"]), None)
        rows.append(dict(b=b, co=x.get("company_name") or b, id=str(x["id"]), t=x["title"], loc=(x.get("location") or {}).get("name", ""), d=x["first_published"][:10], url=x["absolute_url"], pay=[p["min_cents"] / 100, p["max_cents"] / 100, p["currency_type"]] if p else None, txt=plain(x["content"])))
    return len(r["jobs"]), rows


def ashby(b):
    r = get(f"https://api.ashbyhq.com/posting-api/job-board/{urllib.parse.quote(b)}?includeCompensation=true")
    if r is None: return None
    jobs, rows = [x for x in r.get("jobs", []) if x.get("isListed") is not False], []
    for x in jobs:
        if not keep(x.get("publishedAt")): continue
        p = next((c for c in (x.get("compensation") or {}).get("summaryComponents") or [] if c.get("compensationType") == "Salary" and c.get("minValue")), None)
        rows.append(dict(b=b, co=b, id=x["id"], t=x["title"], loc=x.get("location") or "", d=x["publishedAt"][:10], url=x["jobUrl"], pay=[p["minValue"], p.get("maxValue") or p["minValue"], p["currencyCode"], p["interval"]] if p else None, txt=plain(x.get("descriptionPlain"))))
    return len(jobs), rows


def lever(b):
    r = get(f"https://api.lever.co/v0/postings/{b}?mode=json"); time.sleep(1.1)  # Lever asks for one request a second.
    if r is None: return None
    rows = []
    for x in r:
        d = dt.datetime.fromtimestamp(x["createdAt"] / 1000, dt.timezone.utc).date().isoformat()
        if not keep(d): continue
        s = x.get("salaryRange"); lists = "\n".join(l["text"] + "\n" + l["content"] for l in x.get("lists", []))
        rows.append(dict(b=b, co=b, id=x["id"], t=x["text"], loc=(x.get("categories") or {}).get("location") or "", d=d, url=x["hostedUrl"], pay=[s["min"], s["max"], s["currency"], s["interval"]] if s else None, txt=plain((x.get("descriptionPlain") or "") + "\n" + lists + "\n" + (x.get("additionalPlain") or ""))))
    return len(r), rows


if __name__ == "__main__":
    raw = pathlib.Path(sys.argv[1]); raw.mkdir(parents=True, exist_ok=True)
    json.dump(hacker_news(), open(raw / "hn.json", "w"))
    for name, fn in (("greenhouse", greenhouse), ("ashby", ashby), ("lever", lever)):
        ok = seen = 0; rows = []
        for b in BOARDS[name]:
            r = fn(b)
            if r: ok += 1; seen += r[0]; rows += r[1]
        json.dump(dict(ok=ok, seen=seen, rows=rows), open(raw / f"{name}.json", "w")); print(name, ok, "boards", seen, "ads checked", len(rows), "kept")
