import { existsSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";

const nextDir = join(process.cwd(), ".next");
const serverDir = join(nextDir, "server");
const chunksDir = join(serverDir, "chunks");

function isCorruptedCache() {
  if (!existsSync(chunksDir) || !existsSync(join(serverDir, "webpack-runtime.js"))) {
    return false;
  }

  const chunkFiles = readdirSync(chunksDir).filter((file) => file.endsWith(".js"));
  if (chunkFiles.length === 0) {
    return false;
  }

  // Webpack runtime requires ./{id}.js relative to .next/server/, not ./chunks/{id}.js
  return chunkFiles.some((file) => {
    const chunkId = file.replace(/\.js$/, "");
    return !existsSync(join(serverDir, file)) && existsSync(join(chunksDir, file));
  });
}

if (isCorruptedCache()) {
  console.warn(
    "[ClientScope] Corrupted .next cache detected (webpack chunk path mismatch). Cleaning..."
  );
  rmSync(nextDir, { recursive: true, force: true });
  console.warn("[ClientScope] Cache cleared. Starting fresh dev build.");
}
