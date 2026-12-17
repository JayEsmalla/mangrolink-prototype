const { test } = require("node:test");
const assert = require("node:assert/strict");
const { links, baseRate, eligible, rank, methods } = require("./model.js");

test("central strip splits one baseline patch, using the original denominator", () => {
  const { baseline, parts, impact, priority } = links[0].analysis;
  assert.equal(baseline.cells, 3478);
  assert.deepEqual(
    parts.map((p) => p.cells),
    [1775, 1679],
  );
  assert.equal(impact, (2 * 1775 * 1679) / (3478 * 3477));
  assert.equal(priority, 0.78 * impact);
});

test("alternate path survives removal and scores zero impact", () => {
  const { baseline, parts, impact, priority } = links[3].analysis;
  assert.equal(parts.length, 1);
  assert.equal(parts[0].cells, baseline.cells - 15);
  assert.equal(impact, 0);
  assert.equal(priority, 0);
});

test("each eligible scenario conserves pixels and reconciles example contributions", () => {
  const expected = [78, 54, 71, 25, 47];
  for (const [i, l] of eligible.entries()) {
    const { baseline, parts, risk, impact, priority } = l.analysis;
    assert.equal(
      parts.reduce((n, p) => n + p.cells, l.cells),
      baseline.cells,
    );
    assert.equal(risk, expected[i]);
    assert.equal(
      l.factors.reduce((n, x) => n + x, baseRate),
      risk,
    );
    assert.ok(impact >= 0 && impact <= 1);
    assert.equal(priority, (risk / 100) * impact);
  }
});

test("every method ranks the same candidates and excludes the unresolved anchor", () => {
  assert.equal(links[5].analysis, null);
  assert.equal(eligible.length, 5);
  for (const [method, [, score]] of Object.entries(methods)) {
    const ranked = rank(method);
    assert.deepEqual(new Set(ranked), new Set(eligible));
    assert.ok(!ranked.includes(links[5]));
    assert.ok(ranked.every((l, i) => i === 0 || score(l) <= score(ranked[i - 1])));
  }
  assert.equal(rank("priority")[2].id, "ML-005");
  assert.equal(rank("risk")[2].id, "ML-002");
});
