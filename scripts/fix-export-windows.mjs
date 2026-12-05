/**
 * Works around a Next.js static-export bug on Windows: route-segment prefetch files are
 * written as nested folders (`__next.X\today\__PAGE__.txt`) instead of dot-joined names
 * (`__next.X.today.__PAGE__.txt`), because path.relative returns backslashes there.
 * On Linux/macOS (Vercel, GitHub Actions) the output is already correct and this does nothing.
 */
import { promises as fs } from "node:fs";
import path from "node:path";

const OUT = path.resolve(process.argv[2] ?? "out");
let moved = 0;

async function listFiles(dir) {
  const out = [];
  for (const e of await fs.readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...(await listFiles(p)));
    else out.push(p);
  }
  return out;
}

async function walk(dir) {
  for (const e of await fs.readdir(dir, { withFileTypes: true })) {
    if (!e.isDirectory()) continue;
    const p = path.join(dir, e.name);
    if (e.name.startsWith("__next.")) {
      for (const file of await listFiles(p)) {
        const rel = path.relative(dir, file).split(path.sep).join(".");
        await fs.rename(file, path.join(dir, rel));
        moved++;
      }
      await fs.rm(p, { recursive: true, force: true });
    } else {
      await walk(p);
    }
  }
}

await walk(OUT);
if (moved) console.log(`fix-export-windows: flattened ${moved} prefetch files`);
