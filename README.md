# brogo

**Read what shaped engineering. Keep up with what's next.**

brogo helps engineers keep up with engineering blogs and research papers, whether they've never read a paper before or read them every week.

## What it aims to be

Good engineering writing is scattered across company blogs, research labs, personal sites and arXiv. Most of it is written for people who already know the field. Beginners don't know where to start, and experienced engineers don't have time to check fifty sites. brogo tries to fix both problems:

- **The classics, made approachable.** These are the famous papers and posts everyone should read. Each one comes with a plain-language summary, why it matters, and what to take away from it.
- **What's new.** It collects the latest posts and papers from the teams and labs that are actually worth reading, so you don't have to follow them all yourself.
- **A way in for beginners.** Each field has a step-by-step starter path: what to read first, in what order, and what to build to make it stick.
- **Something for every level.** Everything is tagged by field, experience level and what it helps you with, so a beginner and a staff engineer can both find the right next read.

The goal is to be a small, opinionated set worth your time, not another firehose. Clarity and taste come before volume.

## What it is

| Section | What you get |
| --- | --- |
| **Home** | Pick your experience level and field in one sentence ("I'm *just starting out* and I want to learn *Distributed Systems*"). You get your starter path and the first readings for you. Also: a shelf of all-time classics and the freshest posts from the live feed. |
| **Start here** (`/paths`) | 9 starter paths, one per field. Each is a series of modules: 2–3 readings in order, then a hands-on build project, then optional "go deeper" readings. Progress is tracked as you mark readings done. |
| **Library** (`/library`) | 133 hand-picked papers, blogs and talks, 30 of them marked essential. Filter by field, experience (beginner, intermediate, advanced), what it helps with (system design, shipping production systems, performance, building with AI, reading research, engineering judgment) and format. Search and sort too. Every reading has its own page with a summary, why it matters, key ideas, a build exercise where there is one, its place in a starter path, and what to read next. |
| **Latest** (`/latest`) | A live feed, refreshed hourly, from 55 sources: company engineering blogs (Cloudflare, Netflix, Meta, Stripe, Figma, Discord and more), research labs (Google Research, DeepMind, OpenAI and more), independent writers, Hugging Face Daily Papers and arXiv. Each item is automatically tagged by field and level, and can be filtered the same way as the library. |
| **Sources** (`/sources`) | Every source followed, and why it's worth reading. |
| **How we choose** (`/about`) | The selection criteria, plus a beginner's guide to reading a paper in three passes. |
| **Saved** (`/saved`) | Your bookmarks and finished readings. They're stored in your browser, so there's no account. |
| **⌘K** | Search across readings, paths, fields and sources from any page. |

### The fields

Distributed Systems · Databases & Data · Machine Learning · LLMs & AI Engineering · Systems & Performance · Frontend & Product · Security · Infrastructure & Reliability · Software Design & Craft

### How readings are chosen

- **Papers** use the test-of-time standard from conferences like FOCS, SIGOPS, VLDB and NeurIPS: lasting, broad impact rather than raw citation counts. Picks also show up across many independent course syllabi and reading lists (MIT 6.5840, CMU 15-445, Stanford CS336, Ilya Sutskever's list). Recent work needs a best-paper award, wide adoption, or to be the original source of a now-common technique.
- **Blogs** are chosen for depth (real architecture and tradeoffs), candor (outage reports, alternatives they rejected) and years of consistent quality.

## Running it

```bash
npm install
npm run dev     # http://localhost:3000
npm run build && npm start
```

## Where things live

| What | File |
| --- | --- |
| Fields, levels, goals ("helps you with") | `src/lib/taxonomy.ts` |
| The curated library (133 papers, blogs, talks) | `src/lib/library.ts` |
| Starter paths (modules: read → build → go deeper) | `src/lib/paths.ts` |
| Sources for the live feed (55 blogs, labs, writers, arXiv, HF Daily Papers) | `src/lib/sources.ts` |
| Feed fetching, parsing and auto-tagging (cached 1h) | `src/lib/feed.ts` |
| Saved / read / preferences (per browser, localStorage) | `src/lib/store.ts` |
| Design tokens and motion rules | `src/app/globals.css` |

## Adding content

- **A reading:** add an entry to `LIBRARY` with a beginner-friendly `summary`, a `why`, and optionally `ideas` and a `build` exercise. It shows up in the library, search, related reads and its own page automatically.
- **A path module:** reference library ids in `read` (core, in order) and `extra` (optional).
- **A source:** add it to `SOURCES` with a working RSS/Atom URL. Set `strict: true` for broad blogs, so only posts matching engineering keywords get through.

## Design notes

- Warm neutral palette. One ink color does the job of an accent, so hierarchy comes from type (Newsreader serif for reading, Geist for UI).
- Motion follows Emil Kowalski's design-engineering rules:
  - custom ease-out curves, and only `transform`/`opacity` are animated
  - 0.97 press scale on buttons, hover styles only on `(hover: hover)` devices
  - one staggered entrance per list on first paint, nothing on filter changes
  - no animation on the keyboard-driven ⌘K menu
  - gentler motion under `prefers-reduced-motion`
