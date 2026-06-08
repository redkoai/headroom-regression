import test from "node:test";
import assert from "node:assert/strict";
import { loadConfig } from "../src/config.js";

test("loadConfig normalizes demo cases", async () => {
  const config = await loadConfig("examples/headroom.config.json");

  assert.equal(config.cases.length, 2);
  assert.match(config.reportPath, /reports\/demo-report\.md$/);
  assert.match(config.cases[0].originalContextPath, /billing-original\.txt$/);
});
