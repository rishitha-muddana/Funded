# Test record

Checked on December 23, 2026 from a clean `npm ci`, using Node 22.24.0 on Linux and installed Google Chrome. Strict TypeScript and both builds passed.

| Suite | Passed | Scope |
| --- | ---: | --- |
| Rules, scoring and browser model | 15 | The matching rules, all three answer keys and scores, live-run safety with stand-in responses, dates and quotes in the site data, and the browser model against the Python one |
| Data pipeline | 13 | The date window, sentence splitting, pay parsing, company names and the word search |
| Browser, server build | 21 | Eleven pages at 320, 390, 768, 1024 and 1440 pixels, search by keyboard, taking a job ad apart, both kinds of test, changed amounts, pasted ads staying in the browser, links and the film |
| Browser, GitHub Pages build | 21 | The same checks on the files that GitHub Pages serves, at the same `/Funded` address |

Automated accessibility checks (axe) ran on all eleven pages with no violations. That does not establish full accessibility conformance.

## Not checked

- Claude's labels, by a person.
- **Run it live** with a real API key. Tests use stand-in responses.
- `pipeline/collect.py` against the live job feeds. Its date filter is tested, but the ads in this release were collected through a browser.
- The narration, by ear. Speech recognition understood every line.
- Physical phones, Safari and Firefox.
