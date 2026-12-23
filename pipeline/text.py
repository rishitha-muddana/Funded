"""Splitting ads into sentences, finding the duties section, and reading pay."""
import re

SPLIT = re.compile(r"(?<=[.!?;])\s+(?=[A-Z•\-*])")
START = re.compile(r"responsibilit|what you.{0,6}ll (?:do|be doing|own)|what you will|you will:|in this role|your role|the role|day[- ]to[- ]day|your impact|you.ll:|key duties|the job", re.I)
STOP = re.compile(r"qualificat|requirement|about you|who you are|you have|what we.re looking|you might|you may be|must have|skills|experience|benefits|compensation|perks|we offer|nice to have|bonus|preferred|about (?:us|the company)", re.I)


def sentences(text):
    out = []
    for line in text.split("\n"):
        for s in SPLIT.split(line):
            s = re.sub(r"\s+", " ", s).strip(" •*-–·\t")
            if len(s) >= 25:
                out.append(s)
    return out


def duties(text):
    """Lines in the part of the ad that lists what the person will do. Empty if there is no such part."""
    out, on = [], False
    for line in text.split("\n"):
        s = re.sub(r"\s+", " ", line).strip(" •*-–·\t")
        if not s:
            continue
        head = len(s) < 70 and not s.endswith(".")
        if head and STOP.search(s):
            on = False
            continue
        if head and START.search(s):
            on = True
            continue
        if on and len(s) >= 25:
            out.append(s)
    return out if 4 <= len(out) <= 30 else []


def usd_year(pay):
    """[min, max, currency, interval?] to a yearly USD range, or None."""
    if not pay or pay[2] != "USD" or not pay[0]:
        return None
    lo, hi = float(pay[0]), float(pay[1] or pay[0])
    interval = str(pay[3]).lower() if len(pay) > 3 and pay[3] else ""
    if "hour" in interval or (not interval and hi < 500):
        lo, hi = lo * 2080, hi * 2080
    elif "month" in interval:
        lo, hi = lo * 12, hi * 12
    elif "week" in interval or "day" in interval:
        return None
    if not (15000 <= lo <= hi <= 1_500_000):
        return None
    return [round(lo), round(hi)]
