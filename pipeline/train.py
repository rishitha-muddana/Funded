"""Train the small reader that runs in the visitor's browser, and score it on companies it has not seen."""
import collections, json, math, pathlib, re
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import GroupKFold
from config import PATTERN, WORK
from names import slug

ROOT = pathlib.Path(__file__).resolve().parent.parent
CLASSES = ["building", "hiring", "neither"]
TOKEN = r"[a-z][a-z0-9'&/-]*[a-z0-9]|[a-z]"


CUES = {
    "cue_webuild": r"\b(?:we|we're|we are|is|are|company)\b.{0,40}\b(?:building|build|builds|reinventing|automat[a-z]+|creating|platform|helps?|empowers?|provides?|protects?)\b",
    "cue_ourprod": r"\bour (?:platform|software|product|ai|agents?|customers|system|technology)\b|\bai[- ](?:native|powered|agents?)\b|\bstartup\b",
    "cue_exp": r"\b(?:experience|years|familiarity|understanding|knowledge|ability|proven|skills?|background)\b",
    "cue_role": r"\b(?:you will|you'll|you are|you own|responsible for|hiring|looking for|role)\b",
    "cue_apply": r"\b(?:application|applicants?|accommodation|privacy|policy|disability|resume)\b",
    "cue_job": r"\b(?:specialist|analyst|representative|manager|associate|technician|qa engineer|support engineer|recruiter)\b",
}
VERBS = "own manage lead support conduct ensure perform participate respond maintain drive monitor resolve prepare handle coordinate execute identify investigate develop assist provide work partner build triage process receive complete track design collaborate reconcile overseeing managing conducting generate prospect qualify research source schedule troubleshoot".split()


def prep(row):
    # Company names would let the model memorise instead of read.
    s = re.sub(re.escape(row["company"]), " company ", row["sentence"], flags=re.I) if row["company"] else row["sentence"]
    s = s.replace("’", "'").lower()
    toks = re.findall(TOKEN, s)
    f = [f"work_{row['work']}"] + ([f"first_{toks[0]}"] if toks else []) + toks
    f += [k for k, q in CUES.items() if re.search(q, s)]
    if toks and toks[0] in VERBS:
        f.append("cue_verbfirst")
    f.append(f"cue_len{min(4, len(toks) // 10)}")
    raw = row["sentence"].replace("’", "'").lower()
    m = PATTERN[row["work"]].search(raw)
    if m:
        f.append("hit_" + "_".join(m.group(0).split()))
        f += ["pre_" + w for w in re.findall(TOKEN, raw[: m.start()])[-2:]]
        f += ["post_" + w for w in re.findall(TOKEN, raw[m.end():])[:2]]
    return " ".join(f)


def fit(X, y):
    v = TfidfVectorizer(token_pattern=r"\S+", ngram_range=(1, 2), min_df=2, sublinear_tf=True)
    m = LogisticRegression(C=2, class_weight="balanced", max_iter=4000)
    m.fit(v.fit_transform(X), y)
    return v, m


def score(y, p):
    out = dict(accuracy=float(np.mean(y == p)))
    for c in CLASSES:
        tp = int(np.sum((p == c) & (y == c)))
        out[c] = dict(precision=tp / max(1, int(np.sum(p == c))), recall=tp / max(1, int(np.sum(y == c))), count=int(np.sum(y == c)))
    return out


if __name__ == "__main__":
    L = json.load(open(ROOT / "data/labels.json"))["labels"]
    X = np.array([prep(r) for r in L]); y = np.array([r["label"] for r in L]); g = np.array([slug(r["company"]) for r in L])
    pred = np.empty(len(y), dtype=object); conf = np.zeros(len(y))
    for a, b in GroupKFold(5).split(X, y, g):
        assert not set(g[a]) & set(g[b])
        v, m = fit(X[a], y[a]); P = m.predict_proba(v.transform(X[b]))
        pred[b] = m.classes_[P.argmax(1)]; conf[b] = P.max(1)
    res = score(y, pred)
    kw = score(y, np.array(["hiring"] * len(y)))
    sure = conf >= 0.6
    res["sure"] = dict(share=float(sure.mean()), accuracy=float(np.mean(pred[sure] == y[sure])))
    rel = np.array(pred != "neither"); real = y != "neither"
    res["keyword_wrong"] = float(np.mean(~real)); res["reader_wrong_when_it_accepts"] = float(np.mean(~real[rel])); res["real_kept"] = float(np.mean(rel[real]))
    res["baseline_all_hiring"] = kw["accuracy"]; res["rows"] = len(y); res["companies"] = len(set(g))
    print(json.dumps(res, indent=1))
    json.dump(res, open(ROOT / "data/reader-score.json", "w"), indent=1)
    v, m = fit(X, y)
    assert list(m.classes_) == CLASSES
    vocab = {}
    for t, i in v.vocabulary_.items():
        w = m.coef_[:, i]
        if np.abs(w).max() > 0.03:
            vocab[t] = [round(float(v.idf_[i]), 3)] + [round(float(q), 3) for q in w]
    # Dropped terms still count toward vector length, so keep their idf.
    rest = {t: round(float(v.idf_[i]), 3) for t, i in v.vocabulary_.items() if t not in vocab}
    json.dump(dict(classes=CLASSES, sure=0.6, cues=CUES, verbs=VERBS, patterns={k: v[2] for k, v in WORK.items()}, bias=[round(float(b), 4) for b in m.intercept_], terms=vocab, quiet=rest), open(ROOT / "data/reader.json", "w"), separators=(",", ":"))
    # Fixtures so the browser version can be tested against this one.
    idx = list(range(0, len(y), 26))
    P = m.predict_proba(v.transform(X[idx]))
    json.dump([dict(work=L[i]["work"], company=L[i]["company"], sentence=L[i]["sentence"], p=[round(float(q), 4) for q in P[k]]) for k, i in enumerate(idx)], open(ROOT / "tests/reader-fixtures.json", "w"), ensure_ascii=False)
