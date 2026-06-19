import { existsSync } from "fs";
import { join } from "path";

const root = process.cwd();
const serverRoot = join(root, ".next", "server");
const checks = {
  serverRoot611: existsSync(join(serverRoot, "611.js")),
  chunks611: existsSync(join(serverRoot, "chunks", "611.js")),
  serverRoot331: existsSync(join(serverRoot, "331.js")),
  chunks331: existsSync(join(serverRoot, "chunks", "331.js")),
  hasDocument: existsSync(join(serverRoot, "pages", "_document.js")),
};

const payload = {
  sessionId: "c000d5",
  runId: "pre-fix",
  hypothesisId: "B",
  location: "scripts/diagnose-next-cache.mjs",
  message: "Next.js chunk path diagnostic",
  data: checks,
  timestamp: Date.now(),
};

console.log(JSON.stringify(payload));
