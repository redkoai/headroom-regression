import { spawn } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { estimateTokens, evaluateAnswer, lexicalSimilarity } from "./scoring.js";
import { renderMarkdownReport } from "./report.js";

export async function runRegression(config) {
  const results = [];

  for (const testCase of config.cases) {
    const originalContext = await readFile(testCase.originalContextPath, "utf8");
    const compressedContext = await readFile(testCase.compressedContextPath, "utf8");
    const original = await executeCase({ config, testCase, mode: "original", context: originalContext });
    const compressed = await executeCase({ config, testCase, mode: "compressed", context: compressedContext });
    const originalChecks = evaluateAnswer({
      output: original.stdout,
      requiredFacts: testCase.requiredFacts,
      forbiddenFacts: testCase.forbiddenFacts
    });
    const compressedChecks = evaluateAnswer({
      output: compressed.stdout,
      requiredFacts: testCase.requiredFacts,
      forbiddenFacts: testCase.forbiddenFacts
    });
    const similarity = lexicalSimilarity(original.stdout, compressed.stdout);
    const compressionRatio = round(estimateTokens(compressedContext) / estimateTokens(originalContext));
    const passed = originalChecks.passed &&
      compressedChecks.passed &&
      similarity >= testCase.minSimilarity &&
      compressed.exitCode === 0;

    results.push({
      testCase,
      original: {
        ...original,
        checks: originalChecks,
        contextTokens: estimateTokens(originalContext)
      },
      compressed: {
        ...compressed,
        checks: compressedChecks,
        contextTokens: estimateTokens(compressedContext)
      },
      similarity,
      compressionRatio,
      passed
    });
  }

  const summary = summarize(results);
  const report = renderMarkdownReport({ config, summary, results });

  await mkdir(path.dirname(config.reportPath), { recursive: true });
  await writeFile(config.reportPath, report);

  return { summary, results, reportPath: config.reportPath };
}

async function executeCase({ config, testCase, mode, context }) {
  const startedAt = Date.now();
  const output = await runCommand(config.command, {
    cwd: config.configDir,
    timeoutMs: config.timeoutMs,
    env: {
      ...process.env,
      HEADROOM_MODE: mode,
      HEADROOM_CASE_ID: testCase.id,
      HEADROOM_QUESTION: testCase.question,
      HEADROOM_CONTEXT: context,
      HEADROOM_CONTEXT_PATH: mode === "original"
        ? testCase.originalContextPath
        : testCase.compressedContextPath
    }
  });

  return {
    ...output,
    durationMs: Date.now() - startedAt,
    outputTokens: estimateTokens(`${output.stdout}\n${output.stderr}`)
  };
}

function runCommand(command, options) {
  return new Promise((resolve) => {
    const child = spawn(command, {
      cwd: options.cwd,
      env: options.env,
      shell: true,
      stdio: ["ignore", "pipe", "pipe"]
    });

    let stdout = "";
    let stderr = "";
    let timedOut = false;

    const timeout = setTimeout(() => {
      timedOut = true;
      child.kill("SIGTERM");
    }, options.timeoutMs);

    child.stdout.on("data", (chunk) => {
      stdout += chunk.toString();
    });

    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });

    child.on("close", (exitCode) => {
      clearTimeout(timeout);
      resolve({
        stdout,
        stderr: timedOut ? `${stderr}\nTimed out after ${options.timeoutMs}ms.` : stderr,
        exitCode: exitCode ?? 1,
        timedOut
      });
    });
  });
}

function summarize(results) {
  const total = results.length;
  const passed = results.filter((result) => result.passed).length;
  const originalTokens = sum(results.map((result) => result.original.contextTokens));
  const compressedTokens = sum(results.map((result) => result.compressed.contextTokens));
  const tokenSavings = originalTokens - compressedTokens;

  return {
    total,
    passed,
    failed: total - passed,
    passRate: percentage(passed, total),
    originalTokens,
    compressedTokens,
    tokenSavings,
    compressionRatio: round(compressedTokens / originalTokens)
  };
}

function sum(values) {
  return values.reduce((total, value) => total + value, 0);
}

function percentage(count, total) {
  if (total === 0) {
    return 0;
  }

  return Math.round((count / total) * 1000) / 10;
}

function round(value) {
  return Math.round(value * 1000) / 1000;
}
