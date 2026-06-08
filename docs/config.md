# Config Reference

Create `headroom.config.json`.

```json
{
  "command": "node examples/demo-qa.js",
  "minSimilarity": 0.45,
  "cases": [
    {
      "id": "billing-cache",
      "question": "Why does the dashboard show stale billing totals?",
      "originalContextPath": "contexts/billing-original.txt",
      "compressedContextPath": "contexts/billing-compressed.txt",
      "requiredFacts": ["mutation success", "invalidate the billing-summary query key"],
      "forbiddenFacts": ["increase polling"]
    }
  ]
}
```

## Fields

- `command`: command to answer the question from context
- `minSimilarity`: default answer similarity threshold
- `reportPath`: optional Markdown report path
- `cases`: regression cases

Each case supports:

- `id`
- `question`
- `originalContextPath`
- `compressedContextPath`
- `requiredFacts`
- `forbiddenFacts`
- `minSimilarity`

## What Counts As Passing

A case passes only when:

- the original answer contains required facts
- the compressed answer contains required facts
- neither answer contains forbidden facts
- compressed answer similarity meets the threshold
- the compressed command exits successfully
