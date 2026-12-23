import type { Metadata } from "next";
import Link from "next/link";
import score from "@/data/reader-score.json";
import { site } from "@/lib/data";
export const metadata: Metadata = { title: "How it works" };
const n = (x: number) => x.toLocaleString("en-US"), pc = (x: number) => `${Math.round(x * 100)}%`;
export default function Page() {
  const t = site.totals;
  return (
    <div className="page how">
      <h1>How it works</h1>
      <p className="lede">From {n(t.checked)} job ads to {n(t.evidence)} pieces of evidence you can check yourself.</p>
      <ol className="steps">
        <li><h2>Collect</h2><p>We checked {n(t.checked)} ads on Hacker News hiring threads and companies' own job pages, using feeds that are published for anyone to read. {n(t.ads)} were posted between February 1 and September 30, 2025. The rest were left out.</p></li>
        <li><h2>Find candidates</h2><p>A word search for twelve kinds of work picked out {n(t.sentences)} different sentences. Word search is a blunt tool: it finds "warehouse" in "data warehouse" and "suspicious" in warnings about fake recruiters.</p></li>
        <li><h2>Read every one</h2><p>Claude read all {n(t.sentences)} and marked each as hiring for the work, building a product for it, or neither. {n(t.rejected)} were neither, so the word search alone was wrong {pc(t.rejected / t.sentences)} of the time.</p></li>
        <li><h2>Check the quotes</h2><p>Before the site is built, code confirms that each quote really appears in the ad it's credited to, and that no ad falls outside the dates. If either check fails, nothing is published.</p></li>
        <li><h2>Compare the two sides</h2><p>For each kind of work we count companies hiring and companies building, then compare that balance with the average across all twelve. Well above average means room to build. Well below means crowded.</p></li>
        <li><h2>Test the AI</h2><p>For three kinds of work we made practice records with a separate answer key. Rules go first, the AI takes what's left, and code marks the result.</p></li>
      </ol>
      <h2>What to be careful about</h2>
      <ul className="plain">
        <li><b>One reader.</b> Claude did the reading in one pass. A person hasn't checked the labels yet.</li>
        <li><b>A tech-heavy sample.</b> Most ads come from startups and technology companies. Hospitals, shops and factories are barely here.</li>
        <li><b>Survivors.</b> Company job pages only list ads that are still open. The 2025 ads found there are the ones that stayed up a long time.</li>
        <li><b>Rough pay figures.</b> Ads don't say how much time each duty takes. Our pay estimates assume equal time and say so.</li>
        <li><b>The tests are small and invented.</b> Claude helped write them and also took them. Two have a single right answer for every record. In the fraud test the clues were drawn by chance, so nobody could get every case right.</li>
      </ul>
      <h2>The reader on this site</h2>
      <p>The reader on the <Link href="/read">Read an ad</Link> page is much smaller than Claude so it can run in your browser. It learned from the {n(score.rows)} marked sentences and was tested on companies it hadn't seen.</p>
      <div className="scroll"><table><thead><tr><th>Result</th><th>Score</th></tr></thead><tbody>
        <tr><td>Agrees with Claude's reading</td><td>{pc(score.accuracy)}</td></tr>
        <tr><td>Agrees when it says it's sure</td><td>{pc(score.sure.accuracy)}</td></tr>
        <tr><td>How often it's sure</td><td>{pc(score.sure.share)}</td></tr>
        <tr><td>Always answering "hiring" would get</td><td>{pc(score.baseline_all_hiring)}</td></tr>
      </tbody></table></div>
    </div>
  );
}
