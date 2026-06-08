import { loadConfig } from "./config.js";
import { runRegression } from "./runner.js";

export async function runCli(argv) {
  const [command, ...rest] = argv;

  if (!command || command === "help" || command === "--help" || command === "-h") {
    printHelp();
    return;
  }

  if (command !== "run") {
    throw new Error(`Unknown command: ${command}`);
  }

  const args = parseArgs(rest);
  const configPath = args.config ?? "headroom.config.json";
  const config = await loadConfig(configPath);
  const run = await runRegression(config);

  console.log("Headroom Regression complete.");
  console.log(`Cases: ${run.summary.total}`);
  console.log(`Pass rate: ${run.summary.passRate}%`);
  console.log(`Estimated token savings: ${run.summary.tokenSavings}`);
  console.log(`Report: ${run.reportPath}`);

  if (run.summary.failed > 0) {
    process.exitCode = 2;
  }
}

function parseArgs(argv) {
  const parsed = {};

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (!arg.startsWith("--")) {
      continue;
    }

    const key = arg.slice(2);
    const nextValue = argv[index + 1];
    parsed[key] = nextValue && !nextValue.startsWith("--") ? nextValue : true;

    if (parsed[key] === nextValue) {
      index += 1;
    }
  }

  return parsed;
}

function printHelp() {
  console.log(`Headroom Regression

Usage:
  headroom-regression run --config headroom.config.json

What it does:
  Runs a question against original and compressed context.
  Checks required facts, forbidden facts, lexical similarity, and token savings.
  Writes a Markdown report.
`);
}
