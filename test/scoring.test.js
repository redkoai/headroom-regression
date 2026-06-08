import test from "node:test";
import assert from "node:assert/strict";
import { estimateTokens, evaluateAnswer, lexicalSimilarity } from "../src/scoring.js";

test("lexicalSimilarity returns one for equivalent token sets", () => {
  assert.equal(lexicalSimilarity("billing summary query", "query billing summary"), 1);
});

test("evaluateAnswer checks required and forbidden facts", () => {
  const result = evaluateAnswer({
    output: "On mutation success, invalidate the billing-summary query key.",
    requiredFacts: ["mutation success", "billing-summary query key"],
    forbiddenFacts: ["increase polling"]
  });

  assert.equal(result.passed, true);
});

test("evaluateAnswer fails when a required fact is missing", () => {
  const result = evaluateAnswer({
    output: "Add logging around the request.",
    requiredFacts: ["mutation success"]
  });

  assert.equal(result.passed, false);
});

test("estimateTokens gives a stable rough estimate", () => {
  assert.equal(estimateTokens("abcd"), 1);
  assert.equal(estimateTokens("abcde"), 2);
});
