import assert from "node:assert/strict"; import { test } from "node:test";
import model from "../data/reader.json"; import fixtures from "./reader-fixtures.json";
import { classify, readAd, sentences, type Model } from "../lib/reader";
const m = model as unknown as Model;
test("the browser reader gives the same answers as the Python one", () => { for (const f of fixtures) { const p = classify(m, f.work, f.sentence, f.company); p.forEach((x, i) => assert.ok(Math.abs(x - f.p[i]) < 0.02, `${f.company}: ${p} vs ${f.p}`)); } });
test("short lines and bullets are handled", () => assert.deepEqual(sentences("• Reconcile accounts every single month\nshort"), ["Reconcile accounts every single month"]));
test("lines that are too short to read are named, not skipped in silence", () => { const r = readAd(m, "• Pay invoices\n• Answer support tickets\n• Walk the dog\n• Answer support tickets"); assert.equal(r.total, 0); assert.deepEqual(r.short, ["Pay invoices", "Answer support tickets"]); assert.deepEqual(readAd(m, "Reconcile bank accounts at the end of every month.").short, []); });
test("an ad with none of the work returns nothing", () => assert.equal(readAd(m, "We bake bread every morning and sell it by noon.").read.length, 0));
test("words like constructor don't break the lookup", () => assert.ok(classify(m, "records", "constructor toString reconcile __proto__").every(Number.isFinite)));
