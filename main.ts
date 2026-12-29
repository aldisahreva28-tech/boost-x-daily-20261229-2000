// Boost X entry for the make.fun bounty boost-x-daily-20261229-2000.
//
// The entry itself is the set of X posts named in POSTS.json at the
// repository root: up to four quotes, each answering a different recent
// @makefunai pool post, each in its own words and carrying make.fun, a
// tag of @makefunai, and the entrant's play code. This program only has
// to hand that file to the harness unchanged, so it validates the list
// shape and copies POSTS.json byte for byte into the output directory.
// It uses nothing beyond the Node.js standard library, touches no
// network, and produces identical bytes on every run.

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here: string = dirname(fileURLToPath(import.meta.url));
const botDir: string = resolve(process.env.MAKEFUN_BOT_DIR ?? here);
const outputDir: string = resolve(
  process.env.MAKEFUN_OUTPUT_DIR ?? join(here, "out"),
);

const sourcePath: string = join(botDir, "POSTS.json");
const parsed: unknown = JSON.parse(readFileSync(sourcePath, "utf8"));

if (typeof parsed !== "object" || parsed === null || !("posts" in parsed)) {
  throw new Error("POSTS.json must be an object holding a posts list");
}

const posts: unknown = (parsed as { posts: unknown }).posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  throw new Error("POSTS.json must name between 1 and 4 posts");
}

const seen: Set<string> = new Set<string>();
for (const post of posts) {
  if (
    typeof post !== "string" ||
    !/^https:\/\/(x|twitter)\.com\/[^/]+\/status\/\d+$/.test(post)
  ) {
    throw new Error(`not an X post address: ${String(post)}`);
  }
  if (seen.has(post)) {
    throw new Error(`same post listed twice: ${post}`);
  }
  seen.add(post);
}

mkdirSync(outputDir, { recursive: true });
copyFileSync(sourcePath, join(outputDir, "POSTS.json"));

console.log(`POSTS.json copied with ${posts.length} post(s) listed`);
