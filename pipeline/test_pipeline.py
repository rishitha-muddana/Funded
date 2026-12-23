import json, pathlib, sys, unittest
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from build import excerpt, in_window, share, verdict
from collect import keep
from names import canon, slug
from text import duties, sentences, usd_year

AD = "About us\nWe make software for accountants everywhere.\nWhat you'll do\nReconcile bank accounts at the end of every month.\nPrepare journal entries for the finance team.\nAnswer questions from auditors and other teams.\nImprove how the finance team plans its work.\nAbout you\nFive years of experience with a general ledger.\n"

class Text(unittest.TestCase):
    def test_duties_stop_at_requirements(self):
        d = duties(AD); self.assertEqual(len(d), 4); self.assertFalse(any("Five years" in x for x in d))
    def test_no_duties_section(self): self.assertEqual(duties("We are hiring. Email us."), [])
    def test_share_counts_only_matching_duties(self): self.assertEqual(share(dict(text=AD), "records", set()), (2, 4))
    def test_rejected_lines_do_not_count(self): self.assertEqual(share(dict(text=AD), "records", {"prepare journal entries for the finance team."}), (1, 4))
    def test_hourly_pay(self): self.assertEqual(usd_year([20, 25, "USD"]), [41600, 52000])
    def test_other_currencies_are_left_out(self): self.assertIsNone(usd_year([60000, 70000, "EUR", "1 YEAR"]))
    def test_impossible_pay(self): self.assertIsNone(usd_year([1, 9000000, "USD", "1 YEAR"]))
    def test_sentences_split(self): self.assertEqual(len(sentences("Match every payment to an invoice. Call customers who are late to pay.")), 2)

class Build(unittest.TestCase):
    def test_ads_outside_the_dates_stop_the_build(self):
        with self.assertRaises(SystemExit): in_window({"x": dict(id="x", date="2025-10-01")})
        in_window({"x": dict(id="x", date="2025-09-30")})
    def test_verdicts(self):
        self.assertEqual(verdict(35, 2, 206, 110)[0], "open"); self.assertEqual(verdict(5, 18, 206, 110)[0], "crowded"); self.assertEqual(verdict(3, 2, 206, 110)[0], "thin")
    def test_excerpt_keeps_the_match(self): self.assertIn("reconcil", excerpt("word " * 80 + "you will reconcile accounts " + "word " * 80, "records"))
    def test_one_company_one_name(self): self.assertEqual({canon(x) for x in ("Camber", "Juniper", "camber")}, {"Camber"}); self.assertEqual(slug("ether.fi"), "ether-fi")

class Collect(unittest.TestCase):
    def test_window(self):
        self.assertTrue(keep("2025-02-01T00:00:00Z")); self.assertTrue(keep("2025-09-30T23:59:00Z")); self.assertFalse(keep("2025-01-31T23:59:59Z")); self.assertFalse(keep("2025-10-01")); self.assertFalse(keep(None))

if __name__ == "__main__": unittest.main()
