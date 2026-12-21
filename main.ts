// main.ts — hands The Tide Ledger in: copies game/ and screenshots/ to the
// output directory and writes dossier.json with the kit's buildDossier.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

function clearOutput(dir: string): void {
  // Empty the contents only: on the grader /output is a mount point and
  // deleting the directory itself would stop the run.
  mkdirSync(dir, { recursive: true });
  for (const entry of readdirSync(dir)) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
}

function copyTree(name: string): void {
  const source = join(repoRoot, name);
  if (!existsSync(source)) throw new Error(`missing ${name}/ in repository`);
  cpSync(source, join(outputDir, name), { recursive: true });
}

clearOutput(outputDir);
copyTree("game");
copyTree("screenshots");

// Fail loudly here rather than hand in a room with no door: the game page and
// at least three screenshots must be present before the dossier is built.
if (!existsSync(join(outputDir, "game", "index.html"))) {
  throw new Error("game/index.html missing from output");
}
const shots = readdirSync(join(outputDir, "screenshots")).filter((n) => !n.startsWith("."));
if (shots.length < 3 || shots.length > 4) {
  throw new Error(`screenshots/ must hold 3 or 4 images, found ${shots.length}`);
}

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(outputDir, "dossier.json"), dossier);
console.log("The Tide Ledger handed in: game/, screenshots/, dossier.json");
