import type { Metadata } from "next";
import { ReadAd } from "@/components/read-ad";
import score from "@/data/reader-score.json";
import { works } from "@/lib/data";
export const metadata: Metadata = { title: "Read an ad" };
export default function Page() {
  return (
    <div className="page wide">
      <h1>Paste a job ad and see the work inside it</h1>
      <p className="lede">A small reader runs right here in your browser. Nothing you paste is sent anywhere.</p>
      <ReadAd names={Object.fromEntries(works.map((w) => [w.slug, w.name]))} />
      <section className="fine"><h2>How good is it?</h2><p>On companies it had never seen, it agreed with the careful reading {Math.round(score.accuracy * 100)}% of the time, and {Math.round(score.sure.accuracy * 100)}% of the time when it was sure. It's sure about {Math.round(score.sure.share * 100)}% of sentences. For the others it says so.</p></section>
    </div>
  );
}
