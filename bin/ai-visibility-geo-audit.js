#!/usr/bin/env node
import { runCli } from "../src/cli.js";

runCli().catch((err) => {
  console.error(JSON.stringify({ error: err?.message || String(err) }));
  process.exit(1);
});
