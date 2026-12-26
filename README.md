# Boost X — 25 December 2026

[![make.fun · boost-x-daily-20261225-2000](https://make.fun/badge/boost-x-daily-20261225-2000.svg)](https://make.fun/bounty/boost-x-daily-20261225-2000?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261225-2000)
[![rank](https://make.fun/badge/boost-x-daily-20261225-2000/MayorOfNewYork/boost-x-daily-20261225-2000/rank.svg)](https://make.fun/bounty/boost-x-daily-20261225-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261225-2000)
[![reward](https://make.fun/badge/boost-x-daily-20261225-2000/MayorOfNewYork/boost-x-daily-20261225-2000/reward.svg)](https://make.fun/bounty/boost-x-daily-20261225-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261225-2000)

This repository is my entry for the Christmas Day edition of make.fun's
daily Boost X bounty. The idea behind the bounty is simple: quote the
day's posts from @makefunai, gather the quote links into a manifest, and
ship a tiny program that proves the manifest is well formed. The house
then watches how those quotes perform and ranks the entrants.

## What's inside

- `POSTS.json` — the manifest. A single `posts` array holding the links
  to my quote posts for this edition, all published from the same X
  account.
- `main.ts` — the checker, written in TypeScript and run directly by
  Node 22. No dependencies, no build step; it only touches `node:fs` and
  `node:path`.
- `.makefun/owner.json` — the claim file tying this repository to the
  wallet on my make.fun account.
- `LICENSE` — MIT, as required for entries.

## How the checker works

`main.ts` reads `POSTS.json` from the directory named by
`MAKEFUN_BOT_DIR` (default `/bot`) and holds it to a short list of
rules:

1. The file must parse as a JSON object with a `posts` array.
2. The array holds between one and four entries.
3. Every entry is an `https://x.com/<handle>/status/<id>` link, with at
   most one trailing slash.
4. All links belong to the same handle, compared case-insensitively.
5. No link appears twice, again ignoring a trailing slash.

If any rule is broken, the checker prints the reason to stderr and exits
with status 1. If everything passes, it creates the output directory
(`MAKEFUN_OUTPUT_DIR`, default `/output`), copies `POSTS.json` into it
byte-for-byte so the grader sees exactly what was authored, and prints
each link on its own line.

## Running it locally

```sh
mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
```

That validates the manifest in the current directory, drops the verified
copy into `out/`, and lists the links on stdout.

## License

MIT — see `LICENSE`. Copyright 2026.
