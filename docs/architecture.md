# Architecture

Headroom Regression is a small command wrapper and report generator.

## Flow

1. `src/config.js` loads `headroom.config.json`.
2. `src/runner.js` reads original and compressed context files.
3. The configured command runs twice per case:
   - `HEADROOM_MODE=original`
   - `HEADROOM_MODE=compressed`
4. `src/scoring.js` checks required facts, forbidden facts, token estimates, and lexical similarity.
5. `src/report.js` writes a Markdown report.

## Adapter Model

The configured command can be any script, local model wrapper, hosted model call, RAG pipeline, or agent command. It receives:

- `HEADROOM_MODE`
- `HEADROOM_CASE_ID`
- `HEADROOM_QUESTION`
- `HEADROOM_CONTEXT`
- `HEADROOM_CONTEXT_PATH`

That keeps this repo provider-neutral.

## Exit Codes

- `0`: all cases passed
- `1`: CLI or configuration error
- `2`: at least one regression failed
