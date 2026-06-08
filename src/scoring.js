export function estimateTokens(text) {
  return Math.ceil(String(text).length / 4);
}

export function lexicalSimilarity(left, right) {
  const leftTokens = new Set(tokenize(left));
  const rightTokens = new Set(tokenize(right));

  if (leftTokens.size === 0 && rightTokens.size === 0) {
    return 1;
  }

  const intersection = [...leftTokens].filter((token) => rightTokens.has(token)).length;
  const union = new Set([...leftTokens, ...rightTokens]).size;
  return round(intersection / union);
}

export function evaluateAnswer({ output, requiredFacts = [], forbiddenFacts = [] }) {
  const text = String(output).toLowerCase();
  const required = requiredFacts.map((fact) => {
    const passed = text.includes(String(fact).toLowerCase());
    return {
      fact,
      passed,
      message: passed ? `Found required fact: ${fact}` : `Missing required fact: ${fact}`
    };
  });
  const forbidden = forbiddenFacts.map((fact) => {
    const passed = !text.includes(String(fact).toLowerCase());
    return {
      fact,
      passed,
      message: passed ? `Did not include forbidden fact: ${fact}` : `Included forbidden fact: ${fact}`
    };
  });
  const checks = [...required, ...forbidden];

  return {
    passed: checks.every((check) => check.passed),
    checks
  };
}

function tokenize(value) {
  return String(value)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((token) => token.length >= 3);
}

function round(value) {
  return Math.round(value * 1000) / 1000;
}
