// Boost X entry checker — 25 December 2026 edition.
//
// The whole job of this little program is to vouch for POSTS.json before
// the grader ever sees it. It reads the manifest, makes sure every link in
// it is a well-formed X status URL from one and the same account, and —
// only when everything holds up — copies the manifest into the output
// folder untouched and echoes the links back, one per line.
//
// Anything suspicious (a missing file, broken JSON, a stray host, mixed
// handles, a repeated post) is treated as fatal: a message goes to stderr
// and the process exits with status 1, so a bad manifest can never slip
// through quietly.

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// Where the manifest lives and where the verified copy should land.
// Both can be overridden through the environment; the defaults match the
// layout the make.fun runner uses.
const botDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const manifestPath = join(botDir, "POSTS.json");

// A status link is https://x.com/<handle>/status/<numeric id>, with one
// optional trailing slash. Handles on X are letters, digits and
// underscores, between 1 and 15 characters long.
const statusPattern =
  /^https:\/\/x\.com\/([A-Za-z0-9_]{1,15})\/status\/(\d+)\/?$/;

// Bail out loudly. Every failure path funnels through here so the exit
// code and the "error:" prefix stay consistent.
function fail(reason: string): never {
  console.error(`error: ${reason}`);
  process.exit(1);
}

// --- Load and parse the manifest -------------------------------------------

let raw: string;
try {
  raw = readFileSync(manifestPath, "utf8");
} catch {
  fail(`could not read POSTS.json at ${manifestPath}`);
}

let parsed: unknown;
try {
  parsed = JSON.parse(raw!);
} catch {
  fail("POSTS.json is not valid JSON");
}

if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
  fail('POSTS.json must be a JSON object with a "posts" array');
}

const posts = (parsed as { posts?: unknown }).posts;
if (!Array.isArray(posts)) {
  fail('"posts" must be an array of status links');
}
if (posts.length < 1 || posts.length > 4) {
  fail(`"posts" must hold between 1 and 4 links, found ${posts.length}`);
}

// --- Validate every link ----------------------------------------------------
// Three things are checked per entry: it is a string in the expected
// shape, it belongs to the same handle as the first entry (compared
// case-insensitively, since X handles are), and it is not a repeat of an
// earlier link once any trailing slash is trimmed away.

let expectedHandle: string | null = null;
const seen = new Set<string>();
const links: string[] = [];

for (const entry of posts) {
  if (typeof entry !== "string") {
    fail("every entry in \"posts\" must be a string");
  }
  const match = statusPattern.exec(entry);
  if (!match) {
    // Quote the offending value so a typo is obvious at a glance.
    fail(`not an X status link (expected https://x.com/<handle>/status/<id>): "${entry}"`);
  }
  const handle = match[1].toLowerCase();
  if (expectedHandle === null) {
    expectedHandle = handle;
  } else if (handle !== expectedHandle) {
    fail(`links mix handles @${expectedHandle} and @${handle}`);
  }
  const normalized = entry.endsWith("/") ? entry.slice(0, -1) : entry;
  if (seen.has(normalized)) {
    fail(`duplicate link: ${entry}`);
  }
  seen.add(normalized);
  links.push(entry);
}

// --- Emit the verified manifest ---------------------------------------------
// The copy is byte-for-byte: whatever formatting the author chose in
// POSTS.json is exactly what the grader receives.

mkdirSync(outputDir, { recursive: true });
copyFileSync(manifestPath, join(outputDir, "POSTS.json"));

for (const link of links) {
  console.log(link);
}
