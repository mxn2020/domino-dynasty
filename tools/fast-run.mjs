import { createRequire } from "node:module";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const require = createRequire(import.meta.url);
const esbuild = require("esbuild");
const entry = fileURLToPath(new URL("../src/sim/headless.ts", import.meta.url));
const dir = mkdtempSync(join(tmpdir(), "domino-fast-"));
const outfile = join(dir, "headless.mjs");

try {
  await esbuild.build({
    entryPoints: [entry],
    bundle: true,
    format: "esm",
    platform: "neutral",
    outfile,
    logLevel: "silent",
  });
  const sim = await import(pathToFileURL(outfile).href);
  const runs = Number(process.argv[2] || 24);
  const rows = sim.runPolicies(runs, 20261206);
  for (const row of rows) {
    const rate = row.runs ? Math.round((row.wins / row.runs) * 100) : 0;
    const early = row.runs ? Math.round((row.first60 / row.runs) * 100) : 0;
    const down = row.runs ? Math.round(row.down / row.runs) : 0;
    const coins = row.runs ? Math.round(row.coins / row.runs) : 0;
    const time = row.runs ? Math.round(row.time / row.runs) : 0;
    console.log(
      `level ${row.level} ${row.policy} runs ${row.runs} wins ${row.wins} winRate ${rate} first60 ${early} avgDown ${down} avgCoins ${coins} avgTime ${time}`,
    );
  }
} finally {
  rmSync(dir, { recursive: true, force: true });
}
