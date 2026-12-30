// Frostline — Curling Duel: entry builder for the make.fun curling bounty.
//
// What this program does, start to finish:
//   1. Copies the playable game (game/) and its screenshots (screenshots/)
//      from this repository into the output directory.
//   2. Asks the vendored make.fun library to describe that output as a
//      dossier, and writes the result as dossier.json next to the copies.
//
// The output directory comes from MAKEFUN_OUTPUT_DIR when set (handy for
// local checks) and falls back to /output, where the scorer expects it.
// Everything here is offline and deterministic: directory entries are
// visited in sorted order, file bytes are copied verbatim, and nothing
// time- or random-based is written, so two runs produce identical trees.

import { copyFileSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

// The repository root is wherever this file lives, regardless of the
// working directory the scorer launches us from.
const repoRoot = dirname(fileURLToPath(import.meta.url));

// Where the finished entry goes. The environment override exists purely
// so the same program can be dry-run into a scratch folder locally.
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Recursively copy one directory tree. Entries are sorted by name before
// visiting so the traversal order never depends on filesystem quirks,
// and directories are created before their contents land in them.
function copyTree(sourceDir: string, targetDir: string): void {
  mkdirSync(targetDir, { recursive: true });
  const entries = readdirSync(sourceDir).sort();
  for (const entry of entries) {
    const sourcePath = join(sourceDir, entry);
    const targetPath = join(targetDir, entry);
    if (statSync(sourcePath).isDirectory()) {
      copyTree(sourcePath, targetPath);
    } else {
      copyFileSync(sourcePath, targetPath);
    }
  }
}

// Stage the two payload trees the dossier describes: the game itself and
// the screenshots that show it off.
for (const tree of ['game', 'screenshots']) {
  copyTree(join(repoRoot, tree), join(outputDir, tree));
}

// Build the dossier from the staged output (not from the repository), so
// what gets described is exactly what gets handed in. The caps mirror
// this bounty's limits: source text budget, at most four screenshots of
// 256 KiB each, and the overall game size ceiling.
const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});

writeFileSync(join(outputDir, 'dossier.json'), dossier);
