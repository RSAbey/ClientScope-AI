import { existsSync } from "node:fs";
import { join } from "node:path";

const serverDir = join(process.cwd(), ".next", "server");
const chunkAtRoot = join(serverDir, "331.js");
const chunkInChunks = join(serverDir, "chunks", "331.js");

const payload = {
  sessionId: "c000d5",
  runId: process.argv[2] ?? "diagnose",
  hypothesisId: "A",
  location: "scripts/diagnose-chunks.mjs",
  message: "Webpack chunk path diagnostic",
  data: {
    chunkAtRoot: existsSync(chunkAtRoot),
    chunkInChunks: existsSync(chunkInChunks),
    mismatch: !existsSync(chunkAtRoot) && existsSync(chunkInChunks),
    expectedRequirePath: join(serverDir, "331.js"),
    actualChunkPath: chunkInChunks,
  },
  timestamp: Date.now(),
};

console.log(JSON.stringify(payload.data, null, 2));

fetch("http://127.0.0.1:7611/ingest/a05cc126-e7b5-4780-a06a-15765a014ace", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "X-Debug-Session-Id": "c000d5",
  },
  body: JSON.stringify(payload),
}).catch(() => {});
