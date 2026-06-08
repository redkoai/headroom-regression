# Contributing

Thanks for helping improve Headroom Regression.

## Good Contributions

- Better answer similarity scoring with tests.
- Provider-neutral adapter examples.
- Realistic public context-compression fixtures.
- Report improvements that make dropped facts easier to diagnose.

## Local Checks

```bash
npm test
npm run check
npm run demo
```

## Design Rule

Keep the runner provider-neutral. Compression tools and model calls should fit through the command contract before they become core features.
