# Headroom Regression

Regression tests for context compression so cheaper prompts do not quietly change answers.

Token compression is great until it drops the one fact your agent needed. Headroom Regression gives teams a small, provider-neutral way to test original context against compressed context and catch answer drift before it lands in production.

## Quick Start

```bash
git clone https://github.com/redkoai/headroom-regression.git
cd headroom-regression
npm test
npm run demo
```

The demo writes:

```text
reports/demo-report.md
```

## What It Checks

- Did the compressed context preserve required facts?
- Did it avoid forbidden or misleading facts?
- Did the answer stay similar enough to the original answer?
- How many estimated tokens did compression save?

## Example

```json
{
  "command": "node demo-qa.js",
  "minSimilarity": 0.45,
  "cases": [
    {
      "id": "billing-cache",
      "question": "Why does the dashboard show stale billing totals after a successful payment mutation?",
      "originalContextPath": "contexts/billing-original.txt",
      "compressedContextPath": "contexts/billing-compressed.txt",
      "requiredFacts": ["mutation success", "invalidate the billing-summary query key"],
      "forbiddenFacts": ["increase polling"]
    }
  ]
}
```

Run:

```bash
node ./bin/headroom-regression.js run --config examples/headroom.config.json
```

## Adapter Contract

Your command receives:

- `HEADROOM_MODE`: `original` or `compressed`
- `HEADROOM_CASE_ID`
- `HEADROOM_QUESTION`
- `HEADROOM_CONTEXT`
- `HEADROOM_CONTEXT_PATH`

It should print an answer to stdout. Headroom Regression handles the comparison and report.

## Good Uses

- Test RAG chunk compression.
- Check log summarization before agent handoff.
- Verify coding-agent tool-output compression.
- Add a regression gate before changing a context optimizer.

## Docs

- [Config reference](docs/config.md)
- [Architecture](docs/architecture.md)

## License

MIT
