// Tidebound Lanterns — the hand-in program (Node 22, standard library only).
//
// The game is this repository's game/ folder: plain static files a desktop
// browser plays offline (index.html plus ES modules and one stylesheet, no
// library, no network request). This program hands it in. It copies game/ and
// screenshots/ from beside this file into the output directory — /output in
// the grader, MAKEFUN_OUTPUT_DIR anywhere else — then writes dossier.json
// there with buildDossier from the vendored make.fun library, byte for byte
// as the library produces it. Same repository in, same bytes out, every run:
// the grader runs this twice and compares.
//
// The caps below are the scorer's own (reference/gate.json in the kit). Only
// text_max_bytes shapes the dossier bytes; the rest make this program refuse
// locally exactly what the scorer would refuse — more than 4 screenshots or
// one over 256 KiB, more than 993 entries or 48 MiB under game/, a game path
// over 1000 bytes — so a bad hand-in fails here, where the reason is visible,
// instead of in the grader, where it is not.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//   node serve.ts        # play it at http://localhost:8080

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function handIn(): void {
  mkdirSync(out, { recursive: true });
  cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
  mkdirSync(join(out, 'screenshots'), { recursive: true });
  if (existsSync(join(here, 'screenshots'))) {
    cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
  }

  const caps: DossierCaps = {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  };

  try {
    const dossier = buildDossier(out, caps);
    writeFileSync(join(out, 'dossier.json'), dossier);
    console.log(
      `Tidebound Lanterns: game/, screenshots/ and dossier.json (${dossier.length} bytes) written to ${out}`,
    );
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`dossier refused: ${err.message}`);
      console.error('Fix the named file or cap, then run main.ts again before submitting.');
      process.exitCode = 1;
      return;
    }
    throw err;
  }
}

handIn();
