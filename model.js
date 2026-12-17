"use strict";

// All areas are illustrative counts of 10 m pixels, including the connecting strips.
// Polygon vertices are display coordinates on the synthetic backdrop, not survey data.
const canopy = {
  A: [
    620,
    "940,389 958,396 980,390 1001,363 1036,350 1063,361 1068,391 1030,427 1025,451 1036,486 1023,508 990,495 962,470 938,474 945,450 927,421",
  ],
  B: [
    1040,
    "763,414 797,386 781,340 799,302 846,290 871,316 863,345 909,370 918,416 902,444 872,460 883,496 866,548 815,591 765,584 730,567 701,543 661,542 629,505 639,462 687,471 730,452",
  ],
  C: [
    952,
    "501,642 561,624 596,578 587,534 608,521 632,564 667,585 683,626 749,638 720,686 663,706 664,738 609,777 564,757 528,733 506,727 477,695",
  ],
  D: [
    793,
    "265,689 303,650 362,602 409,618 432,658 422,694 464,743 508,781 472,805 435,813 390,849 309,879 277,869 302,781 282,747",
  ],
  E: [
    820,
    "244,487 279,447 339,425 382,381 423,391 432,417 413,449 418,489 436,508 404,549 342,541 293,571 246,609 212,572",
  ],
  F: [675, "505,339 562,290 608,276 636,304 672,318 711,351 694,403 609,400 550,430 517,398 527,373"],
  G: [
    560,
    "665,159 717,110 776,98 803,123 837,107 871,148 856,217 811,239 763,240 721,275 681,245 642,213",
  ],
  H: [443, "914,253 965,218 994,179 1035,207 1030,245 1041,274 1016,305 958,329 939,285"],
  I: [388, "1071,183 1102,161 1134,178 1141,210 1105,222 1074,263 1059,236"],
};

const links = [
  {
    id: "ML-001",
    name: "Central estuary",
    from: "B",
    to: "C",
    cells: 24,
    x: 699,
    y: 586,
    shape: "701,543 730,567 711,603 728,634 683,626 674,602",
    anchors: [
      [757, 516],
      [633, 665],
    ],
    history: 8,
    factors: [22, 12, 9, -5],
    quality: "Good",
    screen: "ccpc",
    reason: "Both anchors and the connecting strip are visible at baseline.",
  },
  {
    id: "ML-002",
    name: "Eastern tidal channel",
    from: "A",
    to: "B",
    cells: 19,
    x: 920,
    y: 429,
    shape: "918,416 927,421 945,450 938,461 902,444",
    anchors: [
      [994, 417],
      [836, 457],
    ],
    history: 4,
    factors: [10, 6, -5, 3],
    quality: "Fair",
    screen: "cpmp",
    reason: "Some cloud at the patch edge. The baseline path and both anchors are visible.",
  },
  {
    id: "ML-003",
    name: "Southern inlet",
    from: "C",
    to: "D",
    cells: 30,
    x: 457,
    y: 677,
    shape: "432,658 501,642 477,695 422,694",
    anchors: [
      [568, 691],
      [356, 703],
    ],
    history: 6,
    factors: [15, 10, 8, -2],
    quality: "Good",
    screen: "cpcc",
    reason: "The southern strip is visible across three clear observations.",
  },
  {
    id: "ML-004",
    name: "Western creek",
    from: "E",
    to: "F",
    cells: 15,
    x: 470,
    y: 410,
    shape: "432,417 527,373 517,398 413,449",
    anchors: [
      [363, 465],
      [587, 351],
    ],
    history: 2,
    factors: [-13, -6, 8, -4],
    quality: "Good",
    screen: "pccc",
    reason: "A second canopy path joins the same patches north of the selected strip.",
  },
  {
    id: "ML-005",
    name: "Northern floodplain",
    from: "F",
    to: "G",
    cells: 22,
    x: 665,
    y: 273,
    shape: "681,245 702,261 672,318 636,304",
    anchors: [
      [602, 349],
      [763, 183],
    ],
    history: 12,
    factors: [-8, 17, -7, 5],
    quality: "Fair",
    screen: "mpcp",
    reason: "The latest view is partial but covers both anchors and the baseline connection.",
  },
  {
    id: "ML-006",
    name: "Northeast tributary",
    from: "H",
    to: "I",
    cells: 18,
    x: 1051,
    y: 226,
    shape: "1035,207 1071,183 1059,236 1030,245",
    anchors: [
      [979, 264],
      [1108, 194],
    ],
    history: null,
    factors: null,
    quality: "Uncertain",
    screen: "mpmm",
    reason: "Cloud obscures one anchor. Check a wider image for alternative paths before ranking.",
  },
];
const alternate = {
  from: "E",
  to: "F",
  cells: 12,
  shape: "423,391 411,388 453,345 505,339 517,329 519,351 463,360",
};
const edges = [...links, alternate];
const drivers = ["Connection width", "Prior canopy loss", "Edge exposure", "Canopy cover"];
const baseRate = 40;
const origin = "2025-06-15";
const endpoint = "2026-06-15";

// Traverse only the selected baseline patch. Count each retained strip once.
function component(start, excluded) {
  const nodes = new Set([start]);
  for (const node of nodes) {
    for (const edge of edges) {
      if (edge === excluded) continue;
      if (node === edge.from) nodes.add(edge.to);
      if (node === edge.to) nodes.add(edge.from);
    }
  }
  const patchCells = [...nodes].reduce((n, k) => n + canopy[k][0], 0);
  const strips = edges.filter((e) => e !== excluded && nodes.has(e.from));
  return { nodes, cells: patchCells + strips.reduce((n, e) => n + e.cells, 0) };
}

function analyze(link) {
  // This gate is specific to the synthetic baseline, independent of forecast strength.
  if (link.quality === "Uncertain") return null;
  const baseline = component(link.from);
  const a = component(link.from, link);
  const parts = a.nodes.has(link.to) ? [a] : [a, component(link.to, link)];
  parts.sort((a, b) => b.cells - a.cells);
  const qualifying = parts.filter((p) => p.cells >= 45);
  const pairs = qualifying.reduce(
    (sum, a) => sum + qualifying.reduce((n, b) => (a === b ? n : n + a.cells * b.cells), 0),
    0,
  );
  const impact = pairs / (baseline.cells * (baseline.cells - 1));
  const risk = baseRate + link.factors.reduce((n, v) => n + v, 0);
  const level = risk >= 65 ? "High" : risk >= 35 ? "Moderate" : "Low";
  return { baseline, parts, impact, risk, priority: (risk / 100) * impact, level };
}

for (const link of links) link.analysis = analyze(link);
const eligible = links.filter((l) => l.analysis);
const methods = {
  priority: ["Priority index", (l) => l.analysis.priority],
  risk: ["Annual risk", (l) => l.analysis.risk],
  impact: ["Structural impact", (l) => l.analysis.impact],
  history: ["Historical loss", (l) => l.history],
};
function rank(method) {
  const score = methods[method][1];
  return [...eligible].sort((a, b) => score(b) - score(a) || a.id.localeCompare(b.id));
}

// Expose the same calculations to Node's built-in test runner.
if (typeof module !== "undefined") module.exports = { links, baseRate, eligible, rank, methods };
