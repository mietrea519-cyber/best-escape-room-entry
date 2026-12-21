// room-art.js — the painted customs house: one room, one frame, all canvas.
// Layout is exported so hotspots.js clicks exactly what is drawn here.
import { state, SAFE_ICONS } from "./state.js";

export const LAYOUT = {
  porthole: { x: 66, y: 52, w: 150, h: 150 },
  bookshelf: { x: 232, y: 104, w: 138, h: 252 },
  chart: { x: 402, y: 50, w: 214, h: 228 },
  clock: { x: 636, y: 58, w: 92, h: 92 },
  painting: { x: 724, y: 76, w: 172, h: 172 },
  desk: { x: 42, y: 330, w: 330, h: 140 },
  ledger: { x: 150, y: 318, w: 118, h: 44 },
  drawer: { x: 238, y: 384, w: 122, h: 62 },
  rug: { x: 428, y: 438, w: 404, h: 76 },
  plant: { x: 892, y: 356, w: 74, h: 116 },
  wheel: { x: 918, y: 238, w: 92, h: 92 },
  door: { x: 1016, y: 42, w: 168, h: 434 },
  padlock: { x: 1072, y: 272, w: 58, h: 70 },
  keypad: { x: 1196, y: 182, w: 66, h: 124 },
};

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function fill(ctx, color, x, y, w, h, r = 0) {
  ctx.fillStyle = color;
  if (r) { rr(ctx, x, y, w, h, r); ctx.fill(); } else ctx.fillRect(x, y, w, h);
}
function text(ctx, str, x, y, size, color, align = "center", font = "Georgia, serif", weight = "") {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(str, x, y);
}

function drawWallsAndFloor(ctx, t) {
  const wall = ctx.createLinearGradient(0, 0, 0, 384);
  wall.addColorStop(0, "#175263");
  wall.addColorStop(0.7, "#0e3d4a");
  wall.addColorStop(1, "#0a303c");
  fill(ctx, wall, 0, 0, 1280, 384);
  // wallpaper stripes + wainscot
  ctx.fillStyle = "rgba(255,255,255,0.035)";
  for (let x = 24; x < 1280; x += 48) ctx.fillRect(x, 0, 18, 300);
  fill(ctx, "#123f35", 0, 300, 1280, 84);
  fill(ctx, "#c9a24d", 0, 298, 1280, 4);
  ctx.strokeStyle = "rgba(0,0,0,0.35)";
  for (let x = 30; x < 1280; x += 120) { ctx.strokeRect(x, 314, 92, 56); }
  // floor planks in perspective
  const floor = ctx.createLinearGradient(0, 384, 0, 528);
  floor.addColorStop(0, "#4a3220");
  floor.addColorStop(1, "#2b1c10");
  fill(ctx, floor, 0, 384, 1280, 144);
  ctx.strokeStyle = "rgba(0,0,0,0.45)";
  ctx.lineWidth = 2;
  for (let i = 0; i <= 12; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 112 - 40, 384);
    ctx.lineTo(i * 140 - 120, 528);
    ctx.stroke();
  }
  for (const y of [408, 440, 480]) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke(); }
  // hanging bulb with sway
  const sway = Math.sin(t / 1600) * 7;
  ctx.strokeStyle = "#0a0a0a"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(640, 0); ctx.lineTo(640 + sway, 44); ctx.stroke();
  const glow = ctx.createRadialGradient(640 + sway, 58, 4, 640 + sway, 58, 190);
  glow.addColorStop(0, "rgba(255,214,120,0.5)");
  glow.addColorStop(1, "rgba(255,214,120,0)");
  fill(ctx, glow, 430, 0, 420, 260);
  ctx.fillStyle = "#ffd76a";
  ctx.beginPath(); ctx.arc(640 + sway, 56, 11, 0, Math.PI * 2); ctx.fill();
}

function drawPorthole(ctx, t) {
  const { x, y } = LAYOUT.porthole;
  const cx = x + 75, cy = y + 75;
  ctx.fillStyle = "#8a6428";
  ctx.beginPath(); ctx.arc(cx, cy, 74, 0, Math.PI * 2); ctx.fill();
  const sea = ctx.createLinearGradient(0, cy - 64, 0, cy + 64);
  sea.addColorStop(0, "#0b3550"); sea.addColorStop(1, "#062033");
  ctx.fillStyle = sea;
  ctx.beginPath(); ctx.arc(cx, cy, 64, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, 64, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = "#f4ead0";
  ctx.beginPath(); ctx.arc(cx + 30, cy - 34, 15, 0, Math.PI * 2); ctx.fill();
  // a fish drifts past, unimpressed
  const fx = cx - 90 + ((t / 55) % 190);
  const fy = cy + 22 + Math.sin(t / 500) * 6;
  ctx.fillStyle = "#7fc4b5";
  ctx.beginPath(); ctx.ellipse(fx, fy, 17, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(fx - 16, fy); ctx.lineTo(fx - 27, fy - 8); ctx.lineTo(fx - 27, fy + 8);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#062033";
  ctx.beginPath(); ctx.arc(fx + 9, fy - 2, 2, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 7; i++) {
    const bx = cx - 46 + i * 15;
    const by = cy + 58 - ((t / 28 + i * 23) % 110);
    ctx.strokeStyle = "rgba(190,235,255,0.55)";
    ctx.beginPath(); ctx.arc(bx, by, 2.6, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = "#5d421c";
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * 69, cy + Math.sin(a) * 69, 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

const BOOK_COLORS = ["#7a2e2e", "#27536b", "#3f6b35", "#8a6428", "#4b2e63", "#93613a", "#20555a", "#6b2737"];
function drawBookshelf(ctx) {
  const { x, y, w, h } = LAYOUT.bookshelf;
  fill(ctx, "#3a2614", x, y, w, h, 4);
  fill(ctx, "#54371c", x + 6, y + 6, w - 12, h - 12);
  for (let shelf = 0; shelf < 3; shelf++) {
    const sy = y + 18 + shelf * 80;
    let bx = x + 14;
    for (let i = 0; bx < x + w - 26; i++) {
      const bw = 11 + ((i * 7 + shelf * 5) % 8);
      const bh = 52 + ((i * 11 + shelf * 3) % 12);
      fill(ctx, BOOK_COLORS[(i + shelf * 3) % BOOK_COLORS.length], bx, sy + 62 - bh, bw, bh, 2);
      fill(ctx, "rgba(242,212,146,0.75)", bx + 2, sy + 68 - bh, bw - 4, 3);
      bx += bw + 3;
    }
    fill(ctx, "#3a2614", x + 8, sy + 62, w - 16, 7);
  }
}

function drawTideChart(ctx) {
  const { x, y, w, h } = LAYOUT.chart;
  fill(ctx, "#6b4c1c", x - 5, y - 5, w + 10, h + 10, 6);
  fill(ctx, "#f0dfb8", x, y, w, h);
  text(ctx, "TIDE CHART", x + w / 2, y + 24, 21, "#4a3410", "center", "Georgia, serif", "bold");
  text(ctx, "customs harbour · tonight", x + w / 2, y + 46, 12, "#7a5f30", "center", "Georgia, serif", "italic");
  // the wave curve: low, high at 07:42, low again
  ctx.strokeStyle = "#1e6b7a"; ctx.lineWidth = 3; ctx.beginPath();
  for (let i = 0; i <= 40; i++) {
    const px = x + 18 + (i / 40) * (w - 66);
    const py = y + 118 - Math.sin((i / 40) * Math.PI * 2 - 0.6) * 34;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.strokeStyle = "rgba(74,52,16,0.4)"; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x + 18, y + 152); ctx.lineTo(x + w - 48, y + 152); ctx.stroke();
  const peakX = x + 18 + 0.345 * (w - 66);
  ctx.fillStyle = "#b03a2e";
  ctx.beginPath(); ctx.arc(peakX, y + 84, 5, 0, Math.PI * 2); ctx.fill();
  text(ctx, "HIGH 07:42", peakX + 6, y + 72, 14, "#b03a2e", "left", "Courier New, monospace", "bold");
  text(ctx, "low 01:10", x + 20, y + 166, 11, "#7a5f30", "left", "Courier New, monospace");
  text(ctx, "low 13:55", x + w - 50, y + 166, 11, "#7a5f30", "right", "Courier New, monospace");
  // three customs seals stamped down the right edge: the safe's order, in plain sight
  const seals = ["moon", "wave", "key"];
  seals.forEach((seal, i) => {
    const sy = y + 66 + i * 52;
    ctx.strokeStyle = "#8a2e35"; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(x + w - 24, sy, 17, 0, Math.PI * 2); ctx.stroke();
    text(ctx, SAFE_ICONS[seal], x + w - 24, sy + 1, 19, "#8a2e35", "center", "Georgia, serif", "bold");
  });
  text(ctx, "sealed in order ↓", x + w / 2 - 12, y + h - 18, 12, "#8a2e35", "center", "Georgia, serif", "italic");
}

function drawClock(ctx) {
  const { x, y } = LAYOUT.clock;
  const cx = x + 46, cy = y + 46;
  ctx.fillStyle = "#6b4c1c";
  ctx.beginPath(); ctx.arc(cx, cy, 45, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#f4ead0";
  ctx.beginPath(); ctx.arc(cx, cy, 38, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.fillStyle = "#2c2110";
    ctx.beginPath();
    ctx.arc(cx + Math.sin(a) * 31, cy - Math.cos(a) * 31, i % 3 === 0 ? 2.6 : 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  // stopped at 7:42, the moment the tide turned
  const hourA = ((7 + 42 / 60) / 12) * Math.PI * 2;
  const minA = (42 / 60) * Math.PI * 2;
  ctx.strokeStyle = "#2c2110"; ctx.lineCap = "round";
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.sin(hourA) * 19, cy - Math.cos(hourA) * 19); ctx.stroke();
  ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.sin(minA) * 29, cy - Math.cos(minA) * 29); ctx.stroke();
  ctx.fillStyle = "#b03a2e";
  ctx.beginPath(); ctx.arc(cx, cy, 3.6, 0, Math.PI * 2); ctx.fill();
  text(ctx, "stopped", cx, cy + 56, 11, "#9fc4bd", "center", "Georgia, serif", "italic");
}

function drawPaintingOrSafe(ctx) {
  const { x, y, w, h } = LAYOUT.painting;
  if (!state.paintingMoved) {
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate(-0.045); // hangs crooked, and nobody straightens it
    fill(ctx, "#8a6428", -w / 2, -h / 2, w, h, 4);
    const sky = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
    sky.addColorStop(0, "#d9a05a"); sky.addColorStop(0.55, "#7a6a8a"); sky.addColorStop(1, "#1e4a5a");
    fill(ctx, sky, -w / 2 + 9, -h / 2 + 9, w - 18, h - 18);
    ctx.fillStyle = "#f7e3ae";
    ctx.beginPath(); ctx.arc(38, -42, 17, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.6)"; ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(-52 + i * 26, 34 + (i % 2) * 16, 13, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();
    }
    // little ship riding the painted swell
    ctx.fillStyle = "#2c1c10";
    ctx.beginPath();
    ctx.moveTo(-34, 26); ctx.lineTo(22, 26); ctx.lineTo(12, 40); ctx.lineTo(-24, 40);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(-8, -26, 4, 52);
    ctx.fillStyle = "#f4ead0";
    ctx.beginPath();
    ctx.moveTo(-4, -24); ctx.lineTo(26, 20); ctx.lineTo(-4, 20);
    ctx.closePath(); ctx.fill();
    ctx.restore();
    return;
  }
  // the wall safe the painting was hiding
  fill(ctx, "#24343a", x, y, w, h, 8);
  fill(ctx, "#31474f", x + 8, y + 8, w - 16, h - 16, 6);
  text(ctx, "CUSTOMS SAFE", x + w / 2, y + 26, 14, "#c9a24d", "center", "Georgia, serif", "bold");
  if (state.safeOpen) {
    fill(ctx, "#0a1c22", x + 18, y + 44, w - 36, h - 62, 6);
    if (!state.brassKeyTaken) text(ctx, "🔑", x + w / 2, y + h / 2 + 16, 46, "#ffd76a");
    else text(ctx, "empty", x + w / 2, y + h / 2 + 16, 15, "#5f7d84", "center", "Georgia, serif", "italic");
  } else {
    state.safeDials.forEach((face, i) => {
      const dx = x + 36 + i * 50, dy = y + 92;
      const dial = ctx.createRadialGradient(dx - 8, dy - 8, 4, dx, dy, 24);
      dial.addColorStop(0, "#ffe9b0"); dial.addColorStop(1, "#8a6428");
      ctx.fillStyle = dial;
      ctx.beginPath(); ctx.arc(dx, dy, 23, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#5d421c"; ctx.lineWidth = 2.4; ctx.stroke();
      text(ctx, SAFE_ICONS[face], dx, dy + 1, 24, "#2c2110", "center", "Georgia, serif", "bold");
    });
    text(ctx, "three dials · click to turn", x + w / 2, y + h - 22, 12, "#9fc4bd", "center", "Georgia, serif", "italic");
  }
  // painting now leaning against the wall below
  ctx.save();
  ctx.translate(x + 26, y + h + 52);
  ctx.rotate(0.16);
  fill(ctx, "#8a6428", -40, -48, 80, 96, 3);
  fill(ctx, "#5a6a8a", -33, -41, 66, 82);
  ctx.restore();
}

function drawDesk(ctx, t) {
  const { x, y, w } = LAYOUT.desk;
  fill(ctx, "#54371c", x, y + 26, w, 16, 3);           // desktop
  fill(ctx, "#412a14", x + 8, y + 42, 96, 96);          // left pedestal
  fill(ctx, "#412a14", x + w - 132, y + 42, 124, 96);   // drawer pedestal
  const d = LAYOUT.drawer;
  if (state.drawerOpen) {
    fill(ctx, "#2b1c0d", d.x, d.y, d.w, d.h, 4);
    fill(ctx, "#6b4c26", d.x - 6, d.y + d.h - 12, d.w + 12, 14, 3);
    if (!state.crankTaken) text(ctx, "⚙", d.x + d.w / 2, d.y + 26, 34, "#d9c9a0");
    else text(ctx, "· · ·", d.x + d.w / 2, d.y + 26, 16, "#8a7a5a");
  } else {
    fill(ctx, "#5d3f1e", d.x, d.y, d.w, d.h, 4);
    ctx.strokeStyle = "#2b1c0d"; ctx.lineWidth = 2; ctx.strokeRect(d.x + 7, d.y + 7, d.w - 14, d.h - 14);
    ctx.fillStyle = "#c9a24d";
    ctx.beginPath(); ctx.arc(d.x + d.w / 2, d.y + d.h / 2, 6, 0, Math.PI * 2); ctx.fill();
    fill(ctx, "#2b1c0d", d.x + d.w / 2 - 2, d.y + d.h / 2 + 4, 4, 9);
  }
  // ledger, open on the desk
  const l = LAYOUT.ledger;
  fill(ctx, "#7a2e35", l.x - 4, l.y + 8, l.w + 8, 34, 4);
  fill(ctx, "#f4ead0", l.x, l.y + 4, l.w / 2, 32, 3);
  fill(ctx, "#efe0ba", l.x + l.w / 2, l.y + 4, l.w / 2, 32, 3);
  ctx.strokeStyle = "rgba(74,52,16,0.55)"; ctx.lineWidth = 1.4;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(l.x + 8, l.y + 13 + i * 8); ctx.lineTo(l.x + l.w / 2 - 8, l.y + 13 + i * 8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(l.x + l.w / 2 + 8, l.y + 13 + i * 8); ctx.lineTo(l.x + l.w - 8, l.y + 13 + i * 8); ctx.stroke();
  }
  // desk lamp
  const lampX = x + 52;
  ctx.strokeStyle = "#2c2110"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(lampX, y + 26); ctx.lineTo(lampX + 8, y - 34); ctx.stroke();
  ctx.fillStyle = state.lampOn ? "#2e7d6b" : "#274b44";
  ctx.beginPath();
  ctx.moveTo(lampX - 16, y - 30); ctx.lineTo(lampX + 34, y - 30); ctx.lineTo(lampX + 24, y - 56); ctx.lineTo(lampX - 6, y - 56);
  ctx.closePath(); ctx.fill();
  if (state.lampOn) {
    const glow = ctx.createRadialGradient(lampX + 9, y - 22, 4, lampX + 9, y - 22, 150);
    glow.addColorStop(0, `rgba(255,224,150,${0.42 + Math.sin(t / 300) * 0.04})`);
    glow.addColorStop(1, "rgba(255,224,150,0)");
    fill(ctx, glow, lampX - 140, y - 170, 300, 300);
  }
  // stacked customs forms + ink pot
  fill(ctx, "#e8dcbc", x + 268, y + 12, 52, 14, 2);
  fill(ctx, "#d9cba4", x + 272, y + 4, 46, 10, 2);
  ctx.fillStyle = "#1c2c3a";
  ctx.beginPath(); ctx.arc(x + 300, y + 20, 8, 0, Math.PI * 2); ctx.fill();
}

function drawRug(ctx, t) {
  const { x, y, w, h } = LAYOUT.rug;
  ctx.fillStyle = "#6b2737";
  ctx.beginPath();
  ctx.moveTo(x + 34, y); ctx.lineTo(x + w - 34, y); ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#c9a24d"; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 52, y + 10); ctx.lineTo(x + w - 52, y + 10); ctx.lineTo(x + w - 24, y + h - 10); ctx.lineTo(x + 24, y + h - 10);
  ctx.closePath(); ctx.stroke();
  ctx.fillStyle = "rgba(242,212,146,0.8)";
  for (let i = 0; i < 5; i++) {
    const dx = x + 90 + i * 58, dy = y + h / 2;
    ctx.save(); ctx.translate(dx, dy); ctx.rotate(Math.PI / 4);
    ctx.fillRect(-9, -9, 18, 18); ctx.restore();
  }
  if (state.rugLifted) {
    // corner folded back, floorboards beneath
    ctx.fillStyle = "#8a3a4c";
    ctx.beginPath();
    ctx.moveTo(x, y + h); ctx.lineTo(x + 96, y + h); ctx.lineTo(x + 30, y + 16);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#c9a24d"; ctx.lineWidth = 2; ctx.stroke();
    if (!state.inventory.includes("ironKey") && !state.drawerOpen) {
      const glint = 0.6 + Math.sin(t / 240) * 0.4;
      text(ctx, "🗝", x + 52, y + h - 18, 26, `rgba(255,230,160,${glint})`);
    }
  }
}

function drawPlant(ctx) {
  const { x, y, w, h } = LAYOUT.plant;
  ctx.strokeStyle = "#2e6b45"; ctx.lineWidth = 5; ctx.lineCap = "round";
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.34;
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y + h - 42);
    ctx.quadraticCurveTo(
      x + w / 2 + Math.cos(a) * 30, y + h - 42 + Math.sin(a) * 44,
      x + w / 2 + Math.cos(a) * 44, y + h - 42 + Math.sin(a) * 66,
    );
    ctx.stroke();
  }
  ctx.fillStyle = "#9a4a2e";
  ctx.beginPath();
  ctx.moveTo(x + 12, y + h - 44); ctx.lineTo(x + w - 12, y + h - 44);
  ctx.lineTo(x + w - 20, y + h); ctx.lineTo(x + 20, y + h);
  ctx.closePath(); ctx.fill();
  fill(ctx, "#b45a36", x + 8, y + h - 52, w - 16, 12, 3);
  if (!state.coinTaken) text(ctx, "🪙", x + w / 2 + 14, y + h - 58, 17, "#ffd76a");
}

function drawWheel(ctx, t) {
  const { x, y, w } = LAYOUT.wheel;
  const cx = x + w / 2, cy = y + w / 2;
  // chain running from the wheel to the door
  ctx.strokeStyle = state.locks.chain ? "#4a5a52" : "#9aa8a2";
  ctx.lineWidth = 4; ctx.setLineDash([7, 5]);
  ctx.beginPath();
  const sag = state.locks.chain ? 26 : 6;
  ctx.moveTo(cx + 34, cy - 12);
  ctx.quadraticCurveTo(985, cy + sag, LAYOUT.door.x + 6, 300);
  ctx.stroke();
  ctx.setLineDash([]);
  const angle = state.chainTurns * (Math.PI * 2 / 3) + (state.crankAttached ? 0.4 : 0);
  ctx.strokeStyle = "#8a6428"; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(cx, cy, 36, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 6;
  for (let i = 0; i < 4; i++) {
    const a = angle + (i / 4) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * 36, cy + Math.sin(a) * 36);
    ctx.stroke();
    ctx.fillStyle = "#c9a24d";
    ctx.beginPath(); ctx.arc(cx + Math.cos(a) * 36, cy + Math.sin(a) * 36, 6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = "#5d421c";
  ctx.beginPath(); ctx.arc(cx, cy, 11, 0, Math.PI * 2); ctx.fill();
  if (state.crankAttached && !state.locks.chain) {
    const hx = cx + Math.cos(angle) * 52, hy = cy + Math.sin(angle) * 52;
    ctx.strokeStyle = "#d9c9a0"; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(hx, hy); ctx.stroke();
    ctx.fillStyle = "#7a2e35";
    ctx.beginPath(); ctx.arc(hx, hy, 8, 0, Math.PI * 2); ctx.fill();
  }
  text(ctx, state.locks.chain ? "CHAIN ✓" : "CHAIN WHEEL", cx, cy + 56, 12,
    state.locks.chain ? "#8fe6ae" : "#f2d492", "center", "Georgia, serif", "bold");
}

function drawDoor(ctx, t) {
  const { x, y, w, h } = LAYOUT.door;
  const open = state.locks.keypad && state.locks.padlock && state.locks.chain;
  fill(ctx, "#2b1c0d", x - 10, y - 10, w + 20, h + 12, 8);
  const doorGrad = ctx.createLinearGradient(x, y, x + w, y);
  doorGrad.addColorStop(0, "#5d3f1e"); doorGrad.addColorStop(0.5, "#75522a"); doorGrad.addColorStop(1, "#4a3016");
  fill(ctx, doorGrad, x, y, w, h, 5);
  ctx.strokeStyle = "rgba(0,0,0,0.4)"; ctx.lineWidth = 2;
  for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x + i * (w / 4), y); ctx.lineTo(x + i * (w / 4), y + h); ctx.stroke(); }
  // round window with harbour light beyond
  const wx = x + w / 2, wy = y + 96;
  ctx.fillStyle = "#8a6428";
  ctx.beginPath(); ctx.arc(wx, wy, 42, 0, Math.PI * 2); ctx.fill();
  const beyond = ctx.createRadialGradient(wx, wy, 4, wx, wy, 36);
  beyond.addColorStop(0, open ? "#fff3c4" : "#b8d8e0");
  beyond.addColorStop(1, open ? "#e8b45a" : "#3a6a7d");
  ctx.fillStyle = beyond;
  ctx.beginPath(); ctx.arc(wx, wy, 35, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#5d421c"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(wx - 35, wy); ctx.lineTo(wx + 35, wy); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(wx, wy - 35); ctx.lineTo(wx, wy + 35); ctx.stroke();
  text(ctx, "CUSTOMS", wx, y + 168, 17, "#f2d492", "center", "Georgia, serif", "bold");
  text(ctx, "· NO EXIT WITHOUT STAMP ·", wx, y + 190, 10, "#d9c9a0");
  // iron bands + handle
  fill(ctx, "#2e3438", x, y + 214, w, 12);
  fill(ctx, "#2e3438", x, y + h - 58, w, 12);
  ctx.fillStyle = "#c9a24d";
  ctx.beginPath(); ctx.arc(x + w - 26, y + 262, 10, 0, Math.PI * 2); ctx.fill();
  if (open) {
    const pulse = 0.25 + Math.sin(t / 320) * 0.12;
    ctx.strokeStyle = `rgba(255,215,106,${pulse + 0.4})`;
    ctx.lineWidth = 5;
    rr(ctx, x + 3, y + 3, w - 6, h - 6, 6); ctx.stroke();
    text(ctx, "PUSH →", wx, y + h - 96, 20, "#ffe9b0", "center", "Georgia, serif", "bold");
  }
  // padlock + hasp
  const p = LAYOUT.padlock;
  if (!state.locks.padlock) {
    ctx.strokeStyle = "#9aa8a2"; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(p.x + p.w / 2, p.y + 16, 17, Math.PI, 0); ctx.stroke();
    fill(ctx, "#b98a3e", p.x, p.y + 14, p.w, 48, 8);
    ctx.fillStyle = "#2c2110";
    ctx.beginPath(); ctx.arc(p.x + p.w / 2, p.y + 34, 6, 0, Math.PI * 2); ctx.fill();
    fill(ctx, "#2c2110", p.x + p.w / 2 - 2.5, p.y + 36, 5, 12);
    text(ctx, "🔒", p.x + p.w / 2, p.y - 8, 15, "#fff");
  } else {
    text(ctx, "🔓", p.x + p.w / 2, p.y + 34, 34, "#8fe6ae");
  }
  // keypad beside the door
  const k = LAYOUT.keypad;
  fill(ctx, "#1c2c34", k.x, k.y, k.w, k.h, 9);
  ctx.strokeStyle = "#c9a24d"; ctx.lineWidth = 2; rr(ctx, k.x, k.y, k.w, k.h, 9); ctx.stroke();
  fill(ctx, state.locks.keypad ? "#0d3320" : "#04141a", k.x + 8, k.y + 9, k.w - 16, 24, 4);
  text(ctx, state.locks.keypad ? "OPEN" : "▮▮▮▮", k.x + k.w / 2, k.y + 22, 13,
    state.locks.keypad ? "#7dffc4" : "#5f8a94", "center", "Courier New, monospace", "bold");
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 3; c++) {
      const bx = k.x + 10 + c * 17, by = k.y + 42 + r * 18;
      fill(ctx, "#31474f", bx, by, 13, 13, 3);
      text(ctx, String(r * 3 + c + 1 > 9 ? 0 : r * 3 + c + 1), bx + 6.5, by + 7, 9, "#cfe9e2", "center", "Courier New, monospace");
    }
  }
  text(ctx, state.locks.keypad ? "KEYPAD ✓" : "KEYPAD", k.x + k.w / 2, k.y + k.h + 15, 12,
    state.locks.keypad ? "#8fe6ae" : "#f2d492", "center", "Georgia, serif", "bold");
}

function drawWater(ctx, t) {
  // the tide, rising a little as the minutes pass
  const rise = state.started ? Math.min(20, (performance.now() - state.startAt) / 9000) : 0;
  const level = 514 - rise;
  ctx.fillStyle = "rgba(24,110,130,0.5)";
  ctx.beginPath();
  ctx.moveTo(0, 528);
  for (let x = 0; x <= 1280; x += 32) {
    ctx.lineTo(x, level + Math.sin(t / 620 + x / 90) * 2.6);
  }
  ctx.lineTo(1280, 528);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(190,240,255,0.65)"; ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 0; x <= 1280; x += 32) {
    const y = level + Math.sin(t / 620 + x / 90) * 2.6;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
}

export function drawRoom(ctx, t, hoverBox) {
  drawWallsAndFloor(ctx, t);
  drawPorthole(ctx, t);
  drawBookshelf(ctx);
  drawTideChart(ctx);
  drawClock(ctx);
  drawPaintingOrSafe(ctx);
  drawDesk(ctx, t);
  drawRug(ctx, t);
  drawPlant(ctx);
  drawWheel(ctx, t);
  drawDoor(ctx, t);
  drawWater(ctx, t);
  if (!state.lampOn) fill(ctx, "rgba(2,10,16,0.34)", 0, 0, 1280, 528);
  if (hoverBox) {
    ctx.strokeStyle = "rgba(255,215,106,0.9)";
    ctx.lineWidth = 2.4;
    ctx.setLineDash([8, 6]);
    rr(ctx, hoverBox.x - 3, hoverBox.y - 3, hoverBox.w + 6, hoverBox.h + 6, 9);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}
