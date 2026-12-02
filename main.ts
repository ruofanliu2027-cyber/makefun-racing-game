// Neon Rush GP - the hand-in program (Node 22, standard library only).
//
// The game itself is the static site in game/: index.html plus its modules,
// styles and nothing fetched from anywhere. This program delivers it: it
// copies game/ and screenshots/ into the output directory (MAKEFUN_OUTPUT_DIR
// when set, /output in the grader) and writes dossier.json there with the
// vendored make.fun library, under the same caps the scorer grades with, so
// the dossier on disk is byte for byte the one the scorer rebuilds.
// Run it locally with:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The grader's caps: the byte cap shapes the dossier text; the rest only
// refuse what the scorer would refuse anyway (too many or too heavy files).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  mkdirSync(join(out, 'screenshots'), { recursive: true });
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  const gameFiles = countFiles(join(out, 'game'));
  const shots = readdirSync(join(out, 'screenshots')).length;
  const shotsBytes = totalBytes(join(out, 'screenshots'));
  console.log(`Neon Rush GP handed in: ${gameFiles} game files, ${shots} screenshots (${shotsBytes} bytes), dossier of ${dossier.length} bytes.`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: the dossier was refused (${err.message}). Fix the file it names and run again.`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}

/** Files under a directory, at any depth - for the hand-in summary line. */
function countFiles(dir: string): number {
  let total = 0;
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    total += statSync(path).isDirectory() ? countFiles(path) : 1;
  }
  return total;
}

/** Total bytes of files under a directory, at any depth. */
function totalBytes(dir: string): number {
  let total = 0;
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    const st = statSync(path);
    total += st.isDirectory() ? totalBytes(path) : st.size;
  }
  return total;
}
