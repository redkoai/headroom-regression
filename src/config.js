import { readFile } from "node:fs/promises";
import path from "node:path";

export async function loadConfig(configPath) {
  const absolutePath = path.resolve(configPath);
  const raw = await readFile(absolutePath, "utf8");
  const parsed = JSON.parse(raw);
  const configDir = path.dirname(absolutePath);

  validateConfig(parsed);

  return {
    name: parsed.name ?? "Headroom Regression run",
    command: parsed.command,
    timeoutMs: parsed.timeoutMs ?? 30000,
    minSimilarity: parsed.minSimilarity ?? 0.55,
    reportPath: path.resolve(configDir, parsed.reportPath ?? "../reports/headroom-report.md"),
    configDir,
    cases: parsed.cases.map((testCase) => ({
      ...testCase,
      minSimilarity: testCase.minSimilarity ?? parsed.minSimilarity ?? 0.55,
      originalContextPath: path.resolve(configDir, testCase.originalContextPath),
      compressedContextPath: path.resolve(configDir, testCase.compressedContextPath),
      requiredFacts: testCase.requiredFacts ?? [],
      forbiddenFacts: testCase.forbiddenFacts ?? []
    }))
  };
}

function validateConfig(config) {
  if (!config || typeof config !== "object") {
    throw new Error("Config must be a JSON object.");
  }

  if (!config.command || typeof config.command !== "string") {
    throw new Error("Config requires a string command.");
  }

  if (!Array.isArray(config.cases) || config.cases.length === 0) {
    throw new Error("Config requires at least one case.");
  }

  for (const testCase of config.cases) {
    for (const field of ["id", "question", "originalContextPath", "compressedContextPath"]) {
      if (!testCase[field] || typeof testCase[field] !== "string") {
        throw new Error(`Each case requires string field: ${field}`);
      }
    }
  }
}
