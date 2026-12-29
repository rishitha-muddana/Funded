/* The small reader that runs in the browser. Same steps as pipeline/train.py, which trained it. */
export type Model = { classes: string[]; bias: number[]; sure: number; cues: Record<string, string>; verbs: string[]; patterns: Record<string, string>; terms: Record<string, number[]>; quiet: Record<string, number> };
export type Read = { sentence: string; work: string; label: "hiring" | "building" | "neither"; confidence: number; sure: boolean };

const TOKEN = /[a-z][a-z0-9'&/-]*[a-z0-9]|[a-z]/g;
const toks = (s: string): string[] => s.match(TOKEN) ?? [];
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const norm = (s: string) => s.replace(/’/g, "'").toLowerCase();

const parts = (text: string): string[] => {
  const out: string[] = [];
  for (const line of text.split("\n")) for (const s of line.split(/(?<=[.!?;])\s+(?=[A-Z•\-*])/)) {
    const t = s.replace(/\s+/g, " ").replace(/^[ •*\-–·\t]+|[ •*\-–·\t]+$/g, "");
    if (t) out.push(t);
  }
  return out;
};
/* The reader learned from full sentences, so it can't judge a line of two or three words. */
export const sentences = (text: string) => parts(text).filter((t) => t.length >= 25);

export function features(m: Model, work: string, sentence: string, company = ""): string[] {
  const s = norm(company ? sentence.replace(new RegExp(esc(company), "gi"), " company ") : sentence);
  const t = toks(s);
  const f = [`work_${work}`, ...(t.length ? [`first_${t[0]}`] : []), ...t];
  for (const [k, q] of Object.entries(m.cues)) if (new RegExp(q).test(s)) f.push(k);
  if (t.length && m.verbs.includes(t[0])) f.push("cue_verbfirst");
  f.push(`cue_len${Math.min(4, Math.floor(t.length / 10))}`);
  const raw = norm(sentence), hit = new RegExp(m.patterns[work], "i").exec(raw);
  if (hit) {
    f.push("hit_" + hit[0].trim().split(/\s+/).join("_"));
    f.push(...toks(raw.slice(0, hit.index)).slice(-2).map((w) => "pre_" + w), ...toks(raw.slice(hit.index + hit[0].length)).slice(0, 2).map((w) => "post_" + w));
  }
  return f;
}

export function classify(m: Model, work: string, sentence: string, company = ""): number[] {
  const words = features(m, work, sentence, company).join(" ").split(/\s+/);
  const tf = new Map<string, number>();
  words.forEach((w, i) => { tf.set(w, (tf.get(w) ?? 0) + 1); if (i) { const b = words[i - 1] + " " + w; tf.set(b, (tf.get(b) ?? 0) + 1); } });
  let len = 0; const z = [...m.bias], hits: [number, number[]][] = [];
  for (const [t, n] of tf) {
    const known = Object.hasOwn(m.terms, t) ? m.terms[t] : undefined, idf = known?.[0] ?? (Object.hasOwn(m.quiet, t) ? m.quiet[t] : undefined);
    if (idf === undefined) continue;
    const v = (1 + Math.log(n)) * idf; len += v * v;
    if (known) hits.push([v, known]);
  }
  len = Math.sqrt(len) || 1;
  for (const [v, k] of hits) for (let c = 0; c < z.length; c++) z[c] += (v / len) * k[c + 1];
  const top = Math.max(...z), e = z.map((x) => Math.exp(x - top)), sum = e.reduce((a, b) => a + b, 0);
  return e.map((x) => x / sum);
}

/* `short` holds the lines that name one of the kinds of work but are too short to read. */
export function readAd(m: Model, text: string): { read: Read[]; total: number; short: string[] } {
  const all = sentences(text), read: Read[] = [];
  for (const sentence of all) for (const work of Object.keys(m.patterns)) {
    if (!new RegExp(m.patterns[work], "i").test(sentence)) continue;
    const p = classify(m, work, sentence), i = p.indexOf(Math.max(...p));
    read.push({ sentence, work, label: m.classes[i] as Read["label"], confidence: p[i], sure: p[i] >= m.sure });
  }
  const short = parts(text).filter((t) => t.length < 25 && Object.values(m.patterns).some((p) => new RegExp(p, "i").test(t)));
  return { read, total: all.length, short: [...new Set(short)] };
}
