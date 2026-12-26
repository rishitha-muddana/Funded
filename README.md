<div align="center">

<img src="app/icon.svg" width="88" alt="Funded logo">

# Funded

**Find work companies already pay for. See if AI can do it.**

[**Live site**](https://rishitha-muddana.github.io/Funded/) · [Demo](#demo) · [Features](#features) · [Getting started](#getting-started) · [How it works](#how-it-works) · [Accuracy](#how-accurate-is-it) · [Documentation](#documentation)

<a href="https://github.com/rishitha-muddana/Funded/actions/workflows/verify.yml"><img alt="Test status" src="https://github.com/rishitha-muddana/Funded/actions/workflows/verify.yml/badge.svg"></a>
<img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs&logoColor=white">
<img alt="React 19" src="https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white">
<img alt="TypeScript 5" src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white">
<img alt="Python 3" src="https://img.shields.io/badge/Python-3-3776AB?logo=python&logoColor=white">

<a href="https://rishitha-muddana.github.io/Funded/"><img src="docs/images/home.png" width="900" alt="Funded home page with a real job ad for an Accounting Lead"></a>

</div>

Funded is a website that helps you decide what to build. It reads job ads to find problems companies already pay people to solve, shows who is already selling a fix, and tests how much of the work AI can do.

## Demo

https://github.com/user-attachments/assets/8f010a47-2e0a-4587-b778-6c893aef2659

This 57-second film explains the whole project, using one real job ad from start to finish. It has sound. You can also [open it on its own](https://rishitha-muddana.github.io/Funded/funded.mp4) or [try the live site](https://rishitha-muddana.github.io/Funded/).

<div align="center">
<a href="https://rishitha-muddana.github.io/Funded/"><img src="docs/images/demo.gif" width="800" alt="Clip from the film: a real job ad, with the problem and the budget picked out"></a>
</div>

This clip shows how one job ad names a problem and a budget.

## Why Funded?

Having an idea for a product is easy. Knowing whether anyone will pay for it is not. Job ads already hold part of the answer.

- **A job ad names a problem.** Vise advertised for an Accounting Lead. One of the duties is account reconciliation: checking that the company's money records match.
- **It also names a budget.** That job pays $100,000 to $130,000 a year.

One ad could be a fluke, so Funded read 3,565 of them. Ten companies were paying people to match financial records, and seven were already selling a fix. The problem is real, but so is the competition.

## Features

- **Twelve kinds of work:** compares how many companies hire for each one with how many already sell a fix
- **Company pages:** show what each of 229 companies pays people to do or sells a product for
- **Job ad breakdown:** splits one job into the different kinds of work inside it
- **AI tests:** gives AI three real kinds of work, then marks every answer and explains it
- **What-if changes:** edit a payment in the records test and see what breaks
- **Your own ads:** paste any job ad to see which work it's paying for
- **Visible evidence:** every count opens into short quotes, with links to the original ads
- **Private by design:** ads you paste never leave the browser tab

<table>
<tr>
<td width="50%"><img src="docs/images/wall.png" alt="Chart with one strip per company: yellow for companies paying people, blue for companies selling a product"></td>
<td width="50%"><img src="docs/images/test.png" alt="The records test, showing one payment matched to three invoices with the reason"></td>
</tr>
<tr>
<td align="center"><b>Kinds of work:</b> yellow pays people, blue sells a product</td>
<td align="center"><b>AI tests:</b> every answer has a reason and a mark</td>
</tr>
</table>

## Getting started

### Requirements

- Node.js 22 or newer
- npm 10 or newer

You don't need any API keys, a database or paid data.

### Installation

```sh
git clone https://github.com/rishitha-muddana/Funded.git
cd Funded
npm ci
npm run dev
```

Then open http://localhost:3000 and try this:

1. Choose **Take this job apart** on the home page. One job title turns into four kinds of work.
2. Open **AI tests** and choose **Run the test**. The rules go first, then the AI takes the harder payments.
3. Change any amount and run it again. That payment usually goes to a person, because it no longer matches.
4. Open **Read an ad** and paste a job ad of your own.

### Hosted copy

The [live site](https://rishitha-muddana.github.io/Funded/) is a static copy on GitHub Pages, [published on every push](.github/workflows/pages.yml). Everything works there except live AI runs, which need a server. To build it yourself, run `npm run build:pages`.

### Production build

```sh
npm run build
npm start
```

## How it works

```mermaid
flowchart TD
  A([Job ads]) --> B[Keep ads from February to September 2025]
  B --> C[Find sentences about 12 kinds of work]
  C --> D{Hiring for it, or selling a fix?}
  D -->|hiring| E[Companies paying people]
  D -->|selling| F[Companies with a product]
  D -->|neither| G[Thrown out]
  E --> H[Compare the two sides]
  F --> H
  H --> I[Test if AI can do the work]
```

### Finding the problems

Word search finds sentences that might be about a kind of work. Claude then read each one and marked it as hiring, selling or neither.

| Step | Left |
| --- | ---: |
| Ads checked | 42,395 |
| Ads posted from February 1 to September 30, 2025 | 3,565 |
| Sentences found by word search | 779 |
| **Sentences confirmed by reading** | **485** |

Word search alone was wrong 38% of the time. It found "warehouse" in "data warehouse" and "suspicious" in warnings about fake recruiters. The build stops if any quote isn't in the ad it's credited to.

### Comparing the two sides

Each kind of work gets a verdict from its balance of hiring to selling, compared with the average across all twelve.

```text
balance = share of all hiring companies ÷ share of all selling companies

1.5 or more    room to build
0.67 to 1.5    contested
0.67 or less   crowded
```

| Kind of work | Paying people | Selling a fix | Verdict |
| --- | ---: | ---: | --- |
| Responding to outages | 41 | 4 | Room to build |
| Testing software | 35 | 2 | Room to build |
| Finding new customers | 32 | 2 | Room to build |
| Answering customers | 29 | 10 | Room to build |
| Reviewing suspicious activity | 11 | 12 | Crowded |
| Staying compliant | 11 | 10 | Crowded |
| Matching financial records | 10 | 7 | Contested |
| Finding and screening candidates | 9 | 0 | Too few to say |
| Handling invoices and collections | 8 | 13 | Crowded |
| Scheduling and dispatch | 8 | 10 | Crowded |
| Tracking stock and shipments | 7 | 22 | Crowded |
| Reading documents and entering data | 5 | 18 | Crowded |

Counts are companies, not ads. The formula adds one to each count, so small numbers don't swing the result. With fewer than ten companies in total, there's no verdict.

### Testing the AI

Claude took three tests on made-up records. Simple rules took the same tests, so the AI had something to beat.

1. A script makes the practice records and keeps the answer key in a separate file.
2. In the records test, simple rules settle the certain cases first and the AI takes the rest.
3. Code compares every answer with the key.

| Test | Rules alone | With AI |
| --- | --- | --- |
| Match 50 bank payments to invoices | 27 solved | 46 solved, 4 sent to a person, 0 wrong |
| Read 12 invoices and catch the bad ones | 40 of 60 details | 60 of 60 details, all 5 bad invoices held |
| Review 24 suspicious payments | 20 right, 4 wrong, 2 frauds missed | 18 right, 1 wrong, 5 sent to a person, 0 frauds missed |

In the fraud test, the rules got more right. The AI made fewer mistakes because it asked for help when the clues conflicted.

## How accurate is it?

**It's good enough to show you where to look, not to decide for you.** The **Read an ad** page uses a small model that runs in your browser. I tested it on companies it hadn't seen.

| Measure | Score |
| --- | ---: |
| Agrees with Claude's reading | 71% |
| Agrees when it says it's sure | 86% |
| How often it's sure | 46% |
| Simple baseline (always answer "hiring") | 41% |

When the model isn't sure, the site says so. These scores measure agreement with Claude, and a person hasn't checked Claude's labels yet. The AI tests are small and invented, and Claude helped write them, so treat a perfect score as a good sign and not as proof.

## Built with

- **App:** Next.js 16, React 19 and TypeScript
- **Data pipeline:** Python
- **Browser model:** scikit-learn for training, TypeScript for running it
- **Charts:** HTML and CSS, without a chart library
- **Validation:** Zod
- **Film:** Python, [Cinetic Studio](https://github.com/Leonxlnx/cinetic) and [Kokoro](https://github.com/thewh1teagle/kokoro-onnx) for the voice
- **Testing:** Node test runner, Python unittest, Playwright and axe

## Project structure

```text
app/          Pages, styles and the live-run API
components/   Job ad, chart, search, test player and ad reader
lib/          Matching rules, scoring and the browser model
data/         Labels, site data, practice tests and recorded runs
pipeline/     Collecting, checking and training
scripts/      Making and scoring the AI tests
film/         The film and its soundtrack, as code
tests/        Unit, data and browser tests
docs/         Data, film and test notes
```

Start with `pipeline/build.py` for the data and `lib/match.ts` for the matching rules.

## Configuration

Everything here is optional. Copy `.env.example` to `.env.local` to set it.

| Variable | Purpose |
| --- | --- |
| `ANTHROPIC_API_KEY` | Adds a **Run it live** button to the AI tests. Without it, the site plays recorded runs. Set a spending limit on the key. |
| `LIVE_MODEL` | Chooses a different Claude model. |
| `LIVE_RUNS_PER_DAY` | Limits live runs. The default is 40 per server. |
| `PUBLIC_SITE_URL` | Your public address, used in link previews. |

## Testing

```sh
npm run typecheck
npm test
npm run test:data
npx playwright install chromium
npm run build && npm run test:browser
npm run build:pages && npm run test:pages
```

These cover the matching rules, scoring, dates, quotes, links and main browser flows, including keyboard use, accessibility checks and screens from 320 to 1440 pixels wide. GitHub Actions runs them on every push.

## Privacy

Ads you paste are read in the browser tab and disappear when you reload. The site has no accounts, analytics or tracking cookies. Live runs send only the project's own practice records.

## Data and limits

- **Job ads:** Hacker News hiring threads and the public job feeds of Greenhouse, Ashby and Lever, collected on December 22, 2026. The repository holds short quotes with links, not full ads.
- **Who's included:** most ads come from startups and technology companies. Hospitals, shops and factories are barely here.
- **Older ads:** company job pages only list jobs that are still open, so the 2025 ads found there are ones that stayed up a long time.
- **Pay:** ads don't say how much time each duty takes. Pay estimates assume equal time and say so.
- **Causes:** few companies selling a fix can mean room to build. It can also mean the problem is hard to sell to.

> [!NOTE]
> Funded is a personal project. It isn't connected to any company it quotes.

## Documentation

- [How the data is collected and checked](docs/DATA.md)
- [How the film is made](docs/FILM.md)
- [Test record](docs/VERIFICATION.md)
- [Font licenses](docs/licenses)

## Author

**Rishitha Muddana**: [Portfolio](https://rishitha-muddana.github.io/) · [GitHub](https://github.com/rishitha-muddana)
