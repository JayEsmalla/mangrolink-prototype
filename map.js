"use strict";
const scene = $("scene");
let camera = { z: 1, x: 0, y: 0 },
  frame;
const clamp = (x, min, max) => Math.max(min, Math.min(max, x));
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const layers = document.querySelector(".layers");
for (const input of layers.querySelectorAll("input")) {
  input.onchange = () => scene.classList.toggle("hide-" + input.dataset.layer, !input.checked);
}
document.addEventListener("pointerdown", (e) => {
  if (!layers.contains(e.target)) layers.open = false;
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") layers.open = false;
});

function polygon(points, cls) {
  return `<polygon points="${points}" class="${cls}"/>`;
}
function drawMap() {
  const parts = removed ? selected.analysis.parts : [];
  const isolated = parts[1]?.nodes;
  $("riskKey").hidden = removed;
  $("lossKey").hidden = !removed;
  if (removed) {
    $("effect").innerHTML = isolated
      ? '<i class="separated"></i>Separated canopy'
      : '<i class="alternate"></i>Alternate path';
    scene.classList.remove("hide-patches");
    layers.querySelector('[data-layer="patches"]').checked = true;
  }
  $("patches").innerHTML =
    Object.entries(canopy)
      .map(([k, [, shape]]) =>
        polygon(shape, isolated?.has(k) ? "isolated" : k === "H" || k === "I" ? "uncertain" : ""),
      )
      .join("") + polygon(alternate.shape, removed && parts.length === 1 ? "retained" : "");
  $("zones").innerHTML = links
    .map(
      (l) =>
        `<g data-site="${l.id}" class="${l.analysis?.level || "Unknown"}">${polygon(l.shape, l === selected && removed ? "lost" : "")}</g>`,
    )
    .join("");
  const [[x, y], [x2, y2]] = selected.anchors;
  $("anchors").innerHTML = `
    <path d="M${x} ${y}L${selected.x} ${selected.y} ${x2} ${y2}" class="${removed ? "cut" : ""}"/>
    <circle cx="${x}" cy="${y}" r="7"/><circle cx="${x2}" cy="${y2}" r="7"/>`;
  for (const l of links) {
    const g = $(l.id);
    const active = l === selected;
    g.setAttribute("aria-pressed", active);
    g.classList.toggle("removed", active && removed);
    g.querySelector("text").textContent = active && removed ? "Removed" : l.id;
  }
  paint();
}
$("markers").innerHTML = links
  .map(
    (l) => `<g role="button" tabindex="0" id="${l.id}" data-site="${l.id}"
  class="marker ${l.analysis?.level || "Unknown"}" aria-label="${l.id}, ${l.name}, ${l.analysis ? l.analysis.level + " example risk" : "uncertain"}">
  <circle r="22" class="halo"/><circle r="10" class="dot"/>
  <g class="label"><rect x="18" y="-14" width="74" height="28" rx="6"/><text x="55" y="4.5" text-anchor="middle"></text></g></g>`,
  )
  .join("");
function sizes() {
  const w = scene.clientWidth,
    h = scene.clientHeight;
  // Keep all six sites in view while filling the viewport with the illustration.
  const sx = Math.max(w / 1536, Math.min(w / 1070, h / 1024));
  const sy = Math.max(h / 1024, Math.min(h / 850, w / 1536));
  return { w, h, sx, sy };
}
function paint() {
  const { w, h, sx, sy } = sizes();
  if (!w || !h) return;
  const { z } = camera;
  const scaleX = z * sx,
    scaleY = z * sy;
  const padX = (1536 * scaleX - w) / 2,
    padY = (1024 * scaleY - h) / 2;
  camera.x = clamp(camera.x, -padX, padX);
  camera.y = clamp(camera.y, -padY, padY);
  const tx = camera.x - padX,
    ty = camera.y - padY;
  $("world").setAttribute("transform", `translate(${tx} ${ty}) scale(${scaleX} ${scaleY})`);
  for (const l of links) {
    const x = l.x * scaleX + tx,
      y = l.y * scaleY + ty;
    const g = $(l.id);
    const small = w < 550;
    const scale = w < 355 ? 0.72 : small ? 0.84 : 1;
    g.setAttribute("transform", `translate(${x} ${y}) scale(${scale})`);
    const left = small && z === 1 ? ["ML-005", "ML-006"].includes(l.id) : x > w - 145;
    g.querySelector(".label").setAttribute("transform", left ? "translate(-110 0)" : "");
    g.setAttribute("tabindex", x >= 0 && x < w && y >= 0 && y < h ? "0" : "-1");
  }
  $("minus").disabled = z <= 1;
  $("plus").disabled = z >= 5;
}
function move(target, animate = false) {
  cancelAnimationFrame(frame);
  if (!animate || motion.matches) {
    camera = target;
    paint();
    return;
  }
  const start = performance.now(),
    prev = camera;
  function tick(now) {
    const t = clamp((now - start) / 350, 0, 1),
      f = 1 - (1 - t) ** 3;
    camera = {};
    for (const key of ["x", "y", "z"]) camera[key] = prev[key] + (target[key] - prev[key]) * f;
    paint();
    if (t < 1) frame = requestAnimationFrame(tick);
  }
  frame = requestAnimationFrame(tick);
}
function fitMap() {
  move({ z: 1, x: 0, y: 0 }, true);
}
function focusLink() {
  const { sx, sy } = sizes(),
    z = 2.35;
  move({ z, x: (768 - selected.x) * sx * z, y: (512 - selected.y) * sy * z }, true);
}
function zoom(factor, p = { x: 0, y: 0 }, animate = true) {
  const z = clamp(camera.z * factor, 1, 5);
  move(
    { z, x: p.x + ((camera.x - p.x) * z) / camera.z, y: p.y + ((camera.y - p.y) * z) / camera.z },
    animate,
  );
}
$("focus").onclick = focusLink;
$("reset").onclick = fitMap;
$("restore").onclick = () => {
  selectLink(selected);
  fitMap();
  $("scene").focus({ preventScroll: true });
};
$("plus").onclick = () => zoom(1.35);
$("minus").onclick = () => zoom(1 / 1.35);
function point(e) {
  const rect = scene.getBoundingClientRect();
  return { x: e.clientX - rect.left - rect.width / 2, y: e.clientY - rect.top - rect.height / 2 };
}
scene.addEventListener(
  "wheel",
  (e) => {
    e.preventDefault();
    zoom(Math.exp(-e.deltaY * 0.002), point(e), false);
  },
  { passive: false },
);
scene.ondblclick = (e) => {
  if (!e.target.closest("[data-site]")) zoom(1.5, point(e));
};
function choose(el) {
  const link = links.find((l) => l.id === el.dataset.site);
  selectLink(link, true);
}
scene.onclick = (e) => {
  const site = e.target.closest("[data-site]");
  if (site) choose(site);
};
scene.onkeydown = (e) => {
  const site = e.target.closest("[data-site]");
  if (site && ["Enter", " "].includes(e.key)) {
    e.preventDefault();
    choose(site);
    return;
  }
  const shift = { ArrowLeft: [45, 0], ArrowRight: [-45, 0], ArrowUp: [0, 45], ArrowDown: [0, -45] }[e.key];
  if (shift) move({ z: camera.z, x: camera.x + shift[0], y: camera.y + shift[1] });
  else if (e.key === "+" || e.key === "=") zoom(1.35);
  else if (e.key === "-") zoom(1 / 1.35);
  else if (e.key === "Home") fitMap();
  else return;
  e.preventDefault();
};
const pointers = new Map();
let gesture;
const distance = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
const middle = (p, q) => ({ x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 });
function begin() {
  const [p, q] = pointers.values();
  scene.classList.toggle("drag", !!p);
  gesture = p && { ...camera, center: q ? middle(p, q) : p, d: q ? distance(p, q) : 0 };
}
scene.onpointerdown = (e) => {
  if (e.button !== 0 || e.target.closest("[data-site]")) return;
  cancelAnimationFrame(frame);
  pointers.set(e.pointerId, point(e));
  scene.setPointerCapture(e.pointerId);
  begin();
};
scene.onpointermove = (e) => {
  if (!pointers.has(e.pointerId)) return;
  pointers.set(e.pointerId, point(e));
  const [p, q] = pointers.values();
  const center = q ? middle(p, q) : p;
  const z = q && gesture.d ? clamp((gesture.z * distance(p, q)) / gesture.d, 1, 5) : gesture.z;
  move({
    z,
    x: center.x + ((gesture.x - gesture.center.x) * z) / gesture.z,
    y: center.y + ((gesture.y - gesture.center.y) * z) / gesture.z,
  });
};
scene.onlostpointercapture =
  scene.onpointerup =
  scene.onpointercancel =
    (e) => {
      if (pointers.delete(e.pointerId)) begin();
    };
new ResizeObserver(paint).observe(scene);
drawMap();
