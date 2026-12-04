"use strict";
const $ = (id) => document.getElementById(id);
const canvas = $("pitch"),
  ctx = canvas.getContext("2d");
const controls = ["advance", "lateral", "depth", "reach"].map($);
const [advance, lateral, depth, reach] = controls;
const scale = 35,
  X = (x) => 380 + x * scale,
  Y = (y) => 70 + y * scale;
const degrees = (r) => (r * 180) / Math.PI;
let timer = null;
// All coordinates are in metres; the goal line is y = 0.
function geometry(ax, ay, width, progress) {
  const initial = Math.hypot(ax, ay),
    r = width / 2;
  const t = progress * Math.max(0, 1 - 0.65 / initial);
  const gx = ax * t,
    gy = ay * t,
    d = Math.hypot(ax - gx, ay - gy);
  const left = Math.atan2(-3.66 - ax, ay),
    right = Math.atan2(3.66 - ax, ay);
  const center = Math.atan2(gx - ax, ay - gy);
  const half = d <= r ? Math.PI : Math.asin(r / d);
  const lo = Math.max(left, center - half),
    hi = Math.min(right, center + half);
  const total = right - left,
    blocked = Math.max(0, hi - lo);
  return {
    ax,
    ay,
    gx,
    gy,
    d,
    r,
    left,
    right,
    lo,
    hi,
    total,
    blocked,
    free: total - blocked,
    travel: initial * t,
  };
}
function line(x, y, u, v, color, width = 2, dash = []) {
  ctx.beginPath();
  ctx.setLineDash(dash);
  ctx.moveTo(X(x), Y(y));
  ctx.lineTo(X(u), Y(v));
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
  ctx.setLineDash([]);
}
function circle(x, y, r, color) {
  ctx.beginPath();
  ctx.arc(X(x), Y(y), r, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}
function text(s, x, y, color = "#fff") {
  ctx.font = "13px system-ui";
  ctx.textAlign = "center";
  ctx.fillStyle = color;
  ctx.fillText(s, X(x), Y(y));
}
function render() {
  const g = geometry(
    +lateral.value,
    +depth.value,
    +reach.value,
    +advance.value / 100,
  );
  const { ax, ay, gx, gy, d, r, left, right, lo, hi, total, blocked, free } = g;
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 ? "#286b42" : "#24643e";
    ctx.fillRect(0, i * 80, 760, 80);
  }
  ctx.strokeStyle = "#d4e9d9";
  ctx.lineWidth = 2;
  ctx.strokeRect(X(-9.16), Y(0), 18.32 * scale, 5.5 * scale);
  line(-11, 0, 11, 0, "#fff", 3);
  ctx.fillStyle = "#153a29";
  ctx.fillRect(X(-3.66), Y(-0.85), 7.32 * scale, 0.85 * scale);
  ctx.strokeStyle = "#fff";
  ctx.strokeRect(X(-3.66), Y(-0.85), 7.32 * scale, 0.85 * scale);
  for (let x = -3.66; x < 3.66; x += 0.45) line(x, -0.85, x, 0, "#547967", 1);
  function cone(a, b, color) {
    if (b <= a) return;
    ctx.beginPath();
    ctx.moveTo(X(ax), Y(ay));
    ctx.lineTo(X(ax + ay * Math.tan(a)), Y(0));
    ctx.lineTo(X(ax + ay * Math.tan(b)), Y(0));
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }
  cone(left, right, "rgba(255,224,100,.36)");
  cone(lo, hi, "rgba(255,85,85,.65)");
  line(ax, ay, -3.66, 0, "#f7d96e");
  line(ax, ay, 3.66, 0, "#f7d96e");
  if (hi > lo) {
    line(ax, ay, ax + ay * Math.tan(lo), 0, "#ff817b", 2, [6, 4]);
    line(ax, ay, ax + ay * Math.tan(hi), 0, "#ff817b", 2, [6, 4]);
    line(ax + ay * Math.tan(lo), 0, ax + ay * Math.tan(hi), 0, "#ff655f", 5);
  }
  line(ax, ay, gx, gy, "#fff", 1, [4, 5]);
  circle(gx, gy, r * scale, "rgba(106,185,255,.25)");
  const ux = (ay - gy) / d,
    uy = -(ax - gx) / d;
  line(gx - r * ux, gy - r * uy, gx + r * ux, gy + r * uy, "#6ab9ff", 6);
  circle(gx, gy, 11, "#6ab9ff");
  circle(ax, ay, 12, "#fff");
  circle(ax, ay, 5, "#263a32");
  circle(ax + 0.35, ay - 0.22, 5, "#fff");
  text("GOLEIRO", gx, gy - 0.55, "#b8dcff");
  text("ATACANTE", ax, ay + 0.85);
  text("GOL · 7,32 m", 0, -1.2);
  text("Pequena área · 5,5 m", -5.7, 5.15, "#d0e6d5");
  $("distance").textContent = d.toFixed(2) + " m";
  $("free").textContent = degrees(free).toFixed(1) + "°";
  $("blocked").textContent = ((100 * blocked) / total).toFixed(0) + "%";
  $("advanceOut").textContent = g.travel.toFixed(2) + " m";
  $("lateralOut").textContent = ax.toFixed(1) + " m";
  $("depthOut").textContent = ay.toFixed(1) + " m";
  $("reachOut").textContent = (2 * r).toFixed(1) + " m";
  $("shadow").style.left =
    100 * Math.max(0, Math.min(1, (lo - left) / total)) + "%";
  $("shadow").style.width = (100 * blocked) / total + "%";
}
function stop() {
  clearInterval(timer);
  timer = null;
  $("play").textContent = "▶ Simular saída";
}
controls.forEach((el) =>
  el.addEventListener("input", () => {
    stop();
    render();
  }),
);
$("play").addEventListener("click", () => {
  if (timer !== null) {
    stop();
    return;
  }
  if (+advance.value === 100) advance.value = 0;
  $("play").textContent = "Ⅱ Pausar";
  timer = setInterval(() => {
    advance.value = Math.min(100, +advance.value + 1);
    render();
    if (+advance.value === 100) stop();
  }, 45);
});
$("reset").addEventListener("click", () => {
  stop();
  [0, 0, 5.5, 1.8].forEach((v, i) => (controls[i].value = v));
  render();
});
render();
