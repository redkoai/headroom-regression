const context = process.env.HEADROOM_CONTEXT ?? "";
const question = process.env.HEADROOM_QUESTION ?? "";

if (/billing/i.test(question) && /billing-summary/i.test(context)) {
  console.log("The stale totals happen after mutation success because the app does not invalidate the billing-summary query key. Invalidate the billing-summary query key in the mutation success handler so the dashboard refetches.");
} else if (/CSV|date|UTC/i.test(question) && /Date\.UTC|timezone normalization/i.test(context)) {
  console.log("The CSV export shifts dates because timezone normalization is inconsistent. Build exported dates with Date.UTC and assert against UTC serialization.");
} else {
  console.log("The compressed context is missing the facts needed to answer safely.");
}
