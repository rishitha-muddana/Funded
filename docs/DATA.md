# The data

## Sources

| Source | Ads checked | Kept |
| --- | ---: | ---: |
| Hacker News "Who is hiring" threads | 2,637 | 2,637 |
| Greenhouse job pages (228 companies) | 27,776 | 473 |
| Lever job pages (70 companies) | 3,767 | 245 |
| Ashby job pages (277 companies) | 8,215 | 212 |

All four are published for anyone to read. An ad is kept only if it was posted from February 1 to September 30, 2025. The dates are set once, in `pipeline/config.py`, and a test fails if any ad falls outside them.

## From ads to evidence

1. `pipeline/text.py` splits each ad into sentences, and `pipeline/config.py` holds the words that point to each of the twelve kinds of work.
2. Claude read all 779 sentences and marked each one: `hiring` (paying people to do the work), `building` (selling a product for it) or `neither`. The labels are in `data/labels.json`. A person hasn't checked them yet, and the file says so.
3. `pipeline/build.py` joins the labels to the ads and writes `data/site.json`. It stops if a quote isn't in the ad it's credited to.
4. `pipeline/train.py` trains the small model for the **Read an ad** page on the same labels. It keeps every company's sentences on one side of the split, so it's tested on companies it hasn't seen. A test confirms the browser gets the same answers as Python.

## Building it again

```sh
python3 -m pip install -r pipeline/requirements.txt
python3 pipeline/collect.py ../raw
python3 pipeline/build.py ../raw
python3 pipeline/train.py
```

The full ads aren't in this repository, because they belong to the companies that wrote them. Collecting again will find fewer, since old ads get taken down, and `build.py` stops at any label whose ad is gone.
