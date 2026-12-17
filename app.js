"use strict";
const $ = (id) => document.getElementById(id);
const paths = {
  map: "M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16",
  list: "M9 6h12M9 12h9M9 18h6M3 6h1m-1 6h1m-1 6h1",
  book: "M5 3h15v18H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM7 3v18m4-13h5m-5 4h4",
  info: "M22 12a10 10 0 1 0-20 0 10 10 0 0 0 20 0M12 11v5m0-9v.3",
  download: "M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5",
  layers: "m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5",
  pin: "M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  left: "m15 6-6 6 6 6",
  right: "m9 6 6 6-6 6",
  down: "m6 9 6 6 6-6",
  plus: "M5 12h14M12 5v14",
  minus: "M5 12h14",
  focus:
    "M12 2v4m0 12v4M2 12h4m12 0h4M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0",
  fit: "M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5",
  network:
    "M15 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M8 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0m14 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0M10 8l-4 7m8-7 4 7M8 18h8",
  calendar: "M3 5h18v16H3zM7 3v4m10-4v4M3 10h18",
  split: "M12 21v-7q0-4 4-6l5-4m-6 0h6v6M3 4l5 4q4 2 4 6M3 10V4h6",
  undo: "M3 10h12a6 6 0 1 1 0 12h-4M9 4l-6 6 6 6",
  close: "M6 6l12 12M6 18 18 6",
  arrow: "M3 12h18m-6-6 6 6-6 6",
  bars: "M4 20v-3m5 3v-7m5 7V9m5 11V5",
  check: "m5 12 5 5 9-10",
};
const icon = (key) =>
  `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[key]}"/></svg>`;
document.querySelectorAll("[data-icon]").forEach((el) => (el.innerHTML = icon(el.dataset.icon)));
const info = (key) => `<button data-info="${key}" aria-label="About ${key}">${icon("info")}</button>`;
const help = {
  demo: [
    "About this prototype",
    "MangroLink explores which mangrove connections to inspect in Davao del Norte. All map features, imagery, dates, evidence and scores here are synthetic. There is no trained model or verified local forecast.",
    "The study requires independent annual outcomes and cutoff-valid imagery before model fitting. A real assessment would need professional review and field verification.",
    "Select a marker or use the arrows to inspect a connection. Drag to pan, scroll or pinch to zoom, and use the frame button to return to the overview.",
  ],
  risk: [
    "Annual risk",
    "The proposed forecast estimates whether two fixed canopy anchors that are connected at baseline will be separated at the observation near the 12-month endpoint. It does not predict the date of loss.",
    "Demo thresholds are low below 35%, moderate from 35% to below 65%, and high from 65%. Uncertain cases have no score. The displayed values are examples only.",
  ],
  impact: [
    "Structural impact",
    "The index measures the fraction of ordered baseline pixel pairs that would end up in different qualifying canopy components after virtual removal.",
    "For each pair of distinct surviving components, multiply their pixel counts and sum across both directions. Divide by N × (N − 1), where N includes the original strip. Components below 0.45 ha are excluded from the numerator.",
    "This example uses a weighted patch graph. The index describes canopy structure only.",
  ],
  priority: [
    "Priority index",
    "Multiply annual risk as a probability by simulated structural impact. The proposed method requires calibrated probabilities. Here, the values are illustrative and ranks use unrounded scores.",
    "Each method uses the same inspection budget and eligible connections. Historical loss uses example percentages of prior neighborhood loss. Cases with unresolved evidence stay in the verification queue.",
  ],
  drivers: [
    "Forecast drivers",
    "These made-up contributions illustrate how a TreeSHAP explanation could work. They are not model outputs or causal effects.",
    "Add signed percentage points to the 40% example baseline to obtain the displayed annual risk. Positive values raise the estimate and negative values lower it.",
  ],
};
document.addEventListener("click", (e) => {
  const button = e.target.closest("[data-info]");
  if (!button) return;
  const [title, ...body] = help[button.dataset.info];
  $("topic").textContent = title;
  $("explanation").innerHTML = body.map((p) => `<p>${p}</p>`).join("");
  $("dialog").showModal();
});
$("close").onclick = () => $("dialog").close();
$("dialog").onclick = (e) => {
  const { top, bottom, left, right } = $("dialog").getBoundingClientRect();
  if (e.clientX < left || e.clientX > right || e.clientY < top || e.clientY > bottom) $("dialog").close();
};

let selected = links[0],
  removed = false;
const fixed = (n) => n.toFixed(2);
const area = (n) => fixed(n / 100) + " ha";
function gauge(risk) {
  const theta = (Math.PI * risk) / 100;
  return `<div class="gauge">
    <svg viewBox="0 0 160 90" aria-hidden="true">
      <path d="M10 81 A70 70 0 0 1 150 81" pathLength="100" stroke="#e8eeeb"/>
      <path d="M10 81 A70 70 0 0 1 150 81" pathLength="100" stroke="var(--level)" stroke-dasharray="${risk} 100"/>
      <circle cx="${80 - 70 * Math.cos(theta)}" cy="${81 - 70 * Math.sin(theta)}" r="6" stroke="white" stroke-width="3" fill="var(--level)"/>
    </svg>
    <strong>${risk}<span>%</span></strong>
    <div>Annual risk ${info("risk")}</div>
  </div>`;
}
function metrics(a) {
  return `<div class="metrics">
    ${gauge(a.risk)}
    <div class="indices">${[
      ["Structural impact", "impact"],
      ["Priority index", "priority"],
    ]
      .map(([label, key]) => `<div><div>${label} ${info(key)}</div><strong>${fixed(a[key])}</strong></div>`)
      .join("")}</div>
  </div>`;
}
function scenario(a) {
  const split = a.parts.length > 1;
  return `<div class="scenario">
    <b>${split ? "Canopy separates" : "Alternate path retained"}</b>
    <p>${split ? "The two anchors are now in separate components." : "A second connection keeps both anchors linked."}</p>
    <div>Components <strong>1 → ${a.parts.length}</strong></div>
    <div>Largest component <strong>${area(a.baseline.cells)} → ${area(a.parts[0].cells)}</strong></div>
    <div>Removed strip <strong>${area(selected.cells)}</strong></div>
  </div>`;
}
function factors(link) {
  const list = link.factors
    .map((value, i) => ({ value, label: drivers[i] }))
    .sort((a, b) => Math.abs(b.value) - Math.abs(a.value));
  return `<section class="drivers">
    <h3>Forecast drivers ${info("drivers")}<small>Example</small></h3>
    <div class="factor-list">${list
      .map(
        ({ value, label }) => `<div class="factor ${value > 0 ? "positive" : "negative"}">
      <span>${label}</span><div><i style="width:${Math.abs(value) * 2}%"></i></div>
      <b>${value > 0 ? "+" : "−"}${Math.abs(value)} pp</b></div>`,
      )
      .join("")}</div>
    <p>Changes from the 40% baseline in percentage points.</p>
  </section>`;
}
function inspect() {
  const a = selected.analysis;
  const level = a?.level || "Unknown";
  $("position").textContent = links.indexOf(selected) + 1 + " / " + links.length;
  $("inspector").className = level;
  $("inspector").innerHTML = `
    <div class="identity">
      <div class="row"><h2>${selected.id}</h2><span class="badge">${a ? level + " risk" : "Uncertain"}</span></div>
      <p>${selected.name} connection</p>
      <div class="dates">${icon("calendar")}15 Jun 2025 ${icon("arrow")} 15 Jun 2026</div>
    </div>
    ${a ? metrics(a) : `<div class="scenario"><b>Forecast withheld</b><p>${selected.reason} Risk, impact and priority are unavailable.</p></div>`}
    <button id="quality">${icon("bars")} Evidence quality <strong>${selected.quality}</strong>${icon("right")}</button>
    ${
      a
        ? `${removed ? scenario(a) : ""}
      <button class="primary" id="simulate" aria-pressed="${removed}">${removed ? icon("undo") + "Restore connection" : icon("split") + "Simulate connection loss"}</button>
      ${factors(selected)}`
        : `<a class="primary" href="#evidence">Open verification queue ${icon("arrow")}</a>`
    }
    <div class="disclosure">${icon("info")}<span>Demo data only. No trained model or verified local forecast.</span></div>`;
  $("quality").onclick = () => {
    $("filter").value = a ? selected.id : "queue";
    location.hash = "evidence";
  };
  if (a)
    $("simulate").onclick = () => {
      removed = !removed;
      inspect();
      drawMap();
      if (removed) focusLink();
      else fitMap();
      $("simulate").focus({ preventScroll: true });
      if (matchMedia("(max-width:800px)").matches) $("scene").scrollIntoView({ block: "start" });
      else $("simulate").scrollIntoView({ block: "nearest" });
    };
}

function selectLink(link, focus = false) {
  selected = link;
  removed = false;
  inspect();
  drawMap();
  document.querySelector("aside").scrollTop = 0;
  if (focus) focusLink();
}
function step(n) {
  selectLink(links[(links.indexOf(selected) + n + links.length) % links.length], camera.z > 1.01);
}
$("prev").onclick = () => step(-1);
$("next").onclick = () => step(1);

function connection(l) {
  return `<button class="inline" data-select="${l.id}">${l.id} ${icon("right")}</button><small>${l.name}</small>`;
}
$("budget").innerHTML = eligible
  .map((_, i) => `<option value="${i + 1}">${i + 1} site${i ? "s" : ""}</option>`)
  .join("");
$("budget").value = "3";
$("method").innerHTML = Object.entries(methods)
  .map(([k, [label]]) => `<option value="${k}">${label}</option>`)
  .join("");
function priorities() {
  const count = +$("budget").value;
  const method = $("method").value;
  $("ranking").innerHTML = rank(method)
    .map((l, i) => {
      const a = l.analysis;
      return `<tr class="${a.level}"><td>${i + 1}</td><td>${connection(l)}</td><td><span class="badge">${a.risk}%</span></td>
      <td>${fixed(a.impact)}</td><td>${l.history}%</td><td><b>${fixed(a.priority)}</b></td>
      <td>${i < count ? '<b class="included">Included</b>' : "Outside budget"}</td></tr>`;
    })
    .join("");
  $("comparison").innerHTML = Object.entries(methods)
    .map(
      ([key, [label]]) =>
        `<div class="${key === method ? "active" : ""}"><b>${label}</b><p>${rank(key)
          .slice(0, count)
          .map((l) => l.id)
          .join(" · ")}</p></div>`,
    )
    .join("");
}
$("method").onchange = $("budget").onchange = priorities;
const statusNames = { c: "Clear", p: "Partial", m: "Missing" };
for (const link of links) $("filter").add(new Option(link.id, link.id));
function visibleEvidence() {
  const value = $("filter").value;
  if (value === "all") return links;
  if (value === "eligible") return eligible;
  if (value === "queue") return links.filter((l) => !l.analysis);
  return links.filter((l) => l.id === value);
}
function evidence() {
  const list = visibleEvidence();
  $("observations").innerHTML = list
    .map(
      (l) =>
        `<tr><td>${connection(l)}</td>${[...l.screen].map((s) => `<td><span class="${statusNames[s].toLowerCase()}">${statusNames[s]}</span></td>`).join("")}
      <td>${l.screen.split("c").length - 1} / 4</td><td>${l.quality}</td>
      <td><b class="${l.analysis ? "included" : "pending"}">${l.analysis ? "Eligible" : "Verify"}</b></td></tr>`,
    )
    .join("");
  $("review").innerHTML =
    `<h2>Baseline notes</h2>` + list.map((l) => `<p><b>${l.id}</b>${l.reason}</p>`).join("");
}
$("filter").onchange = evidence;

function currentPage() {
  return ["#priorities", "#evidence"].includes(location.hash) ? location.hash.slice(1) : "map";
}
function navigate() {
  const page = currentPage();
  document.querySelectorAll("main>section").forEach((el) => (el.hidden = el.id !== page));
  document.querySelectorAll("nav a").forEach((a) => {
    if (a.hash === "#" + page) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  if (page === "priorities") priorities();
  if (page === "evidence") evidence();
  window.scrollTo(0, 0);
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-select]");
  if (b) {
    location.hash = "map";
    navigate();
    selectLink(
      links.find((l) => l.id === b.dataset.select),
      true,
    );
  }
  if (e.target.closest('a[href="#evidence"]'))
    $("filter").value = e.target.closest("nav") ? "all" : "queue";
});
window.addEventListener("hashchange", navigate);

$("export").onclick = () => {
  const page = currentPage();
  const ranking = page === "priorities";
  const list = ranking ? rank($("method").value) : page === "evidence" ? visibleEvidence() : links;
  const rows = [
    [
      "source",
      "id",
      "connection",
      "origin",
      "nominal_endpoint",
      "outcome",
      "quality",
      "eligible",
      "risk_pct",
      "structural_impact",
      "priority",
      "historical_loss_pct",
      "baseline_note",
      "2025-05-04",
      "2025-05-11",
      "2025-05-18",
      "2025-05-25",
    ],
  ];
  if (ranking) rows[0].push("method", "rank", "budget", "included");
  list.forEach((l, i) => {
    const a = l.analysis;
    const row = [
      "Synthetic demo",
      l.id,
      l.name,
      origin,
      endpoint,
      "Unknown",
      l.quality,
      !!a,
      a?.risk,
      a?.impact,
      a?.priority,
      l.history,
      l.reason,
      ...[...l.screen].map((c) => statusNames[c]),
    ];
    if (ranking) row.push($("method").value, i + 1, $("budget").value, i < +$("budget").value);
    rows.push(row);
  });
  const csv = rows
    .map((row) => row.map((v) => '"' + String(v ?? "").replaceAll('"', '""') + '"').join(","))
    .join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  a.download = "MangroLink-demo-" + page + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
navigate();
inspect();
