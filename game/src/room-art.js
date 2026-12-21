// All room art is drawn in code: the curved lamp-room wall, storm window,
// Fresnel lens, tide chart, safe, dial pedestal and padlocked hatch.
// One room, one frame — every lock the keeper must beat is visible at once.

export const HOTSPOTS = [
  { id: 'window', x: 66, y: 104, w: 272, h: 268, label: 'STORM WINDOW' },
  { id: 'chart', x: 362, y: 112, w: 204, h: 196, label: 'TIDE CHART' },
  { id: 'shelf', x: 362, y: 330, w: 204, h: 84, label: 'KEEPER’S SHELF' },
  { id: 'desk', x: 76, y: 428, w: 272, h: 138, label: 'LOGBOOK DESK' },
  { id: 'lamp', x: 618, y: 96, w: 252, h: 308, label: 'FRESNEL LENS' },
  { id: 'dials', x: 636, y: 416, w: 216, h: 128, label: 'LAMP DIALS' },
  { id: 'safe', x: 918, y: 196, w: 196, h: 268, label: 'SAFE · KEYPAD' },
  { id: 'hatch', x: 906, y: 500, w: 248, h: 124, label: 'HATCH · PADLOCK' },
];

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function plaque(ctx, cx, y, text, accent = '#e8b34b') {
  ctx.font = '700 13px Georgia, serif';
  const w = ctx.measureText(text).width + 22;
  ctx.fillStyle = 'rgba(12,18,22,0.82)';
  rr(ctx, cx - w / 2, y, w, 22, 6); ctx.fill();
  ctx.strokeStyle = 'rgba(232,179,75,0.55)'; ctx.lineWidth = 1; ctx.stroke();
  ctx.fillStyle = accent; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, cx, y + 12);
}

/** The keeper's margin marks, shared by chart, dials and panels. */
export function drawMark(ctx, mark, x, y, s, color = '#f3d489') {
  ctx.save(); ctx.translate(x, y); ctx.strokeStyle = color; ctx.fillStyle = color;
  ctx.lineWidth = Math.max(2, s * 0.14); ctx.lineCap = 'round';
  if (mark === 'moon') {
    ctx.beginPath(); ctx.arc(0, 0, s * 0.62, Math.PI * 0.35, Math.PI * 1.65); ctx.stroke();
    ctx.beginPath(); ctx.arc(s * 0.34, 0, s * 0.5, Math.PI * 1.5, Math.PI * 0.5, true); ctx.stroke();
  } else if (mark === 'wave') {
    for (const dy of [-0.28, 0.28]) {
      ctx.beginPath();
      for (let i = 0; i <= 24; i++) {
        const px = -s * 0.75 + (i / 24) * s * 1.5;
        const py = dy * s + Math.sin((i / 24) * Math.PI * 2) * s * 0.2;
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  } else if (mark === 'star') {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rad = i % 2 === 0 ? s * 0.72 : s * 0.32;
      const px = Math.cos(a) * rad, py = Math.sin(a) * rad;
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  } else { // gull
    ctx.beginPath(); ctx.arc(-s * 0.38, 0, s * 0.42, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
    ctx.beginPath(); ctx.arc(s * 0.38, 0, s * 0.42, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
  }
  ctx.restore();
}

/** Inventory / pickup icons, drawn not loaded. */
export function drawItemIcon(ctx, id, x, y, s) {
  ctx.save(); ctx.translate(x, y);
  if (id === 'oil') {
    ctx.fillStyle = '#b87333'; rr(ctx, -s * 0.32, -s * 0.1, s * 0.64, s * 0.62, s * 0.1); ctx.fill();
    ctx.fillStyle = '#8a5426'; rr(ctx, -s * 0.32, s * 0.18, s * 0.64, s * 0.12, 3); ctx.fill();
    ctx.strokeStyle = '#d99a55'; ctx.lineWidth = s * 0.11; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, -s * 0.1); ctx.lineTo(s * 0.42, -s * 0.52); ctx.stroke();
    ctx.beginPath(); ctx.arc(-s * 0.42, s * 0.08, s * 0.2, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
    ctx.fillStyle = '#f3d489'; ctx.font = `700 ${s * 0.3}px Georgia, serif`;
    ctx.textAlign = 'center'; ctx.fillText('OIL', 0, s * 0.44);
  } else if (id === 'matches') {
    ctx.fillStyle = '#7a2e22'; rr(ctx, -s * 0.5, -s * 0.3, s, s * 0.62, s * 0.08); ctx.fill();
    ctx.fillStyle = '#e8dcc0'; rr(ctx, -s * 0.42, -s * 0.22, s * 0.84, s * 0.46, s * 0.05); ctx.fill();
    ctx.strokeStyle = '#a33b2a'; ctx.lineWidth = s * 0.07;
    for (const dx of [-0.22, 0, 0.22]) {
      ctx.beginPath(); ctx.moveTo(dx * s, s * 0.16); ctx.lineTo(dx * s, -s * 0.1); ctx.stroke();
      ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.arc(dx * s, -s * 0.14, s * 0.07, 0, 7); ctx.fill();
    }
  } else if (id === 'gear') {
    ctx.fillStyle = '#c9973f';
    for (let i = 0; i < 8; i++) {
      ctx.save(); ctx.rotate((i * Math.PI) / 4);
      rr(ctx, -s * 0.13, -s * 0.62, s * 0.26, s * 0.3, 3); ctx.fill(); ctx.restore();
    }
    ctx.beginPath(); ctx.arc(0, 0, s * 0.46, 0, 7); ctx.fill();
    ctx.fillStyle = '#5d4517'; ctx.beginPath(); ctx.arc(0, 0, s * 0.2, 0, 7); ctx.fill();
    ctx.strokeStyle = '#f3d489'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, s * 0.34, 0, 7); ctx.stroke();
  } else if (id === 'key') {
    ctx.strokeStyle = '#d7dde2'; ctx.lineWidth = s * 0.14; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(-s * 0.34, -s * 0.2, s * 0.26, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.16, -s * 0.02); ctx.lineTo(s * 0.46, s * 0.42); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 0.3, s * 0.28); ctx.lineTo(s * 0.48, s * 0.14); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 0.44, s * 0.4); ctx.lineTo(s * 0.58, s * 0.26); ctx.stroke();
  }
  ctx.restore();
}

function drawWallAndFloor(ctx, t) {
  const wall = ctx.createLinearGradient(0, 52, 0, 540);
  wall.addColorStop(0, '#16303a'); wall.addColorStop(0.55, '#1d4250'); wall.addColorStop(1, '#12262e');
  ctx.fillStyle = wall; ctx.fillRect(0, 52, 1280, 492);
  // curved iron ribs of the round lamp room
  ctx.strokeStyle = 'rgba(8,20,26,0.55)'; ctx.lineWidth = 10;
  for (let i = 0; i <= 8; i++) {
    const x = 40 + i * 150;
    ctx.beginPath(); ctx.moveTo(x, 52);
    ctx.quadraticCurveTo(x + (640 - x) * 0.06, 300, x + (640 - x) * 0.14, 544); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(232,179,75,0.14)'; ctx.lineWidth = 2;
  for (const y of [150, 300, 452]) { ctx.beginPath(); ctx.moveTo(0, y); ctx.quadraticCurveTo(640, y + 26, 1280, y); ctx.stroke(); }
  // rivets
  ctx.fillStyle = 'rgba(200,220,228,0.35)';
  for (let i = 0; i <= 8; i++) for (const y of [90, 230, 380, 510]) {
    ctx.beginPath(); ctx.arc(40 + i * 150 + (640 - (40 + i * 150)) * (y / 3600), y, 3, 0, 7); ctx.fill();
  }
  // floorboards fanning toward the viewer
  const floor = ctx.createLinearGradient(0, 500, 0, 640);
  floor.addColorStop(0, '#4a3421'); floor.addColorStop(1, '#2c1e12');
  ctx.fillStyle = floor; ctx.fillRect(0, 500, 1280, 140);
  ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 3;
  for (let i = -6; i <= 14; i++) {
    ctx.beginPath(); ctx.moveTo(640 + i * 60, 500); ctx.lineTo(640 + i * 130, 640); ctx.stroke();
  }
  for (const y of [528, 566, 606]) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke(); }
  // worn round rug under the lens
  ctx.fillStyle = '#5e2f2a'; ctx.beginPath(); ctx.ellipse(744, 588, 230, 42, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(744, 588, 205, 34, 0, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(744, 588, 150, 23, 0, 0, 7); ctx.stroke();
}

function drawWindow(ctx, t, lampLit) {
  const { x, y, w, h } = HOTSPOTS[0];
  ctx.save();
  rr(ctx, x, y, w, h, 90); ctx.clip();
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#0a1626'); sky.addColorStop(0.6, '#17334d'); sky.addColorStop(1, '#0d2b3a');
  ctx.fillStyle = sky; ctx.fillRect(x, y, w, h);
  // moon behind scudding cloud
  ctx.fillStyle = '#e9e2c8'; ctx.beginPath(); ctx.arc(x + 205, y + 52, 24, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(16,34,52,0.85)';
  for (let i = 0; i < 3; i++) {
    const cx = x + ((t * (14 + i * 7) + i * 130) % (w + 160)) - 80;
    ctx.beginPath(); ctx.ellipse(cx, y + 44 + i * 26, 78, 17, 0, 0, 7); ctx.fill();
  }
  // sea + whitecaps
  ctx.fillStyle = '#0e3548'; ctx.fillRect(x, y + h - 86, w, 86);
  ctx.strokeStyle = 'rgba(220,240,248,0.75)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const wy = y + h - 74 + i * 11;
    const off = Math.sin(t * 2.2 + i * 1.7) * 14;
    ctx.beginPath();
    for (let px = 0; px <= w; px += 16) {
      const py = wy + Math.sin((px + off * 4) / 26 + i) * 4;
      px === 0 ? ctx.moveTo(x + px, py) : ctx.lineTo(x + px, py);
    }
    ctx.stroke();
  }
  // rocks + the ship feeling for the channel
  ctx.fillStyle = '#08131c';
  ctx.beginPath(); ctx.moveTo(x + 8, y + h); ctx.lineTo(x + 52, y + h - 58);
  ctx.lineTo(x + 96, y + h - 30); ctx.lineTo(x + 120, y + h); ctx.closePath(); ctx.fill();
  const shipX = x + 168 + Math.sin(t * 0.7) * 5, shipY = y + h - 92 + Math.sin(t * 1.6) * 4;
  ctx.fillStyle = '#050d14';
  ctx.beginPath(); ctx.moveTo(shipX - 44, shipY); ctx.lineTo(shipX + 48, shipY);
  ctx.lineTo(shipX + 34, shipY + 16); ctx.lineTo(shipX - 30, shipY + 16); ctx.closePath(); ctx.fill();
  ctx.fillRect(shipX - 26, shipY - 22, 34, 22); ctx.fillRect(shipX + 16, shipY - 34, 8, 34);
  ctx.fillStyle = lampLit ? '#8fe3a0' : '#ffd76a';
  for (const dx of [-16, -2, 12]) { ctx.beginPath(); ctx.arc(shipX + dx, shipY - 10, 3.2, 0, 7); ctx.fill(); }
  // rain streaks
  ctx.strokeStyle = 'rgba(190,220,235,0.5)'; ctx.lineWidth = 2;
  for (let i = 0; i < 42; i++) {
    const rx = x + ((i * 67 + t * 260) % w);
    const ry = y + ((i * 113 + t * 430) % h);
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 7, ry + 20); ctx.stroke();
  }
  ctx.restore();
  // frame + mullions
  ctx.strokeStyle = '#6d4c2a'; ctx.lineWidth = 12; rr(ctx, x, y, w, h, 90); ctx.stroke();
  ctx.strokeStyle = '#54391e'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y + 4); ctx.lineTo(x + w / 2, y + h - 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 4, y + h * 0.42); ctx.lineTo(x + w - 4, y + h * 0.42); ctx.stroke();
  plaque(ctx, x + w / 2, y + h + 8, lampLit ? 'SHIP TURNING AWAY ✓' : 'SHIP IN THE STORM ⚠', lampLit ? '#8fe3a0' : '#ff9d7a');
}

export function drawTideChart(ctx, x, y, w, h, detailed = false) {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; rr(ctx, x + 6, y + 8, w, h, 6); ctx.fill();
  const paper = ctx.createLinearGradient(x, y, x, y + h);
  paper.addColorStop(0, '#efe3c2'); paper.addColorStop(1, '#dcc491');
  ctx.fillStyle = paper; rr(ctx, x, y, w, h, 6); ctx.fill();
  ctx.strokeStyle = '#8a6d3b'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#4a3418'; ctx.textAlign = 'center';
  ctx.font = `700 ${detailed ? 26 : 16}px Georgia, serif`;
  ctx.fillText('HIGH-WATER TIDES', x + w / 2, y + (detailed ? 38 : 26));
  // grid + tide curve with four numbered peaks: the clue in plain sight
  const gx = x + w * 0.09, gy = y + h * 0.24, gw = w * 0.82, gh = h * 0.46;
  ctx.strokeStyle = 'rgba(90,110,120,0.45)'; ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(gx, gy + (gh / 4) * i); ctx.lineTo(gx + gw, gy + (gh / 4) * i); ctx.stroke(); }
  const peaks = [4, 7, 2, 8];
  ctx.strokeStyle = '#14586e'; ctx.lineWidth = detailed ? 5 : 3.5; ctx.lineJoin = 'round';
  ctx.beginPath();
  const pts = [];
  peaks.forEach((p, i) => {
    const px = gx + gw * (0.14 + i * 0.24);
    const py = gy + gh - (p / 9) * gh;
    pts.push([px, py, p]);
    if (i === 0) ctx.moveTo(gx, gy + gh * 0.92);
    ctx.quadraticCurveTo(px - gw * 0.07, gy + gh * 0.95, px, py);
    ctx.quadraticCurveTo(px + gw * 0.07, gy + gh * 0.95, i === 3 ? gx + gw : px + gw * 0.12, gy + gh * 0.92);
  });
  ctx.stroke();
  for (const [px, py, p] of pts) {
    ctx.fillStyle = '#a33b2a'; ctx.beginPath(); ctx.arc(px, py, detailed ? 7 : 5, 0, 7); ctx.fill();
    ctx.fillStyle = '#7a1f14'; ctx.font = `800 ${detailed ? 34 : 22}px Georgia, serif`;
    ctx.fillText(String(p), px, py - (detailed ? 20 : 14));
  }
  // keeper's margin marks
  const marks = ['moon', 'wave', 'star'];
  marks.forEach((m, i) => drawMark(ctx, m, x + w * (0.3 + i * 0.2), y + h * 0.86, detailed ? 26 : 16, '#14586e'));
  ctx.fillStyle = '#4a3418'; ctx.font = `italic ${detailed ? 19 : 12.5}px Georgia, serif`;
  ctx.fillText('lens bearing, as always →', x + w / 2, y + h * 0.985 - (detailed ? 6 : 2));
  // pins
  ctx.fillStyle = '#a33b2a';
  for (const [px, py] of [[x + 12, y + 12], [x + w - 12, y + 12]]) { ctx.beginPath(); ctx.arc(px, py, 6, 0, 7); ctx.fill(); }
  ctx.restore();
}

function drawShelfAndDesk(ctx, state) {
  // shelf with oil can + jars
  ctx.fillStyle = '#5d4023'; rr(ctx, 362, 392, 204, 14, 4); ctx.fill();
  ctx.fillStyle = '#46301a'; ctx.fillRect(378, 406, 12, 22); ctx.fillRect(538, 406, 12, 22);
  if (!state.inventory.includes('oil')) drawItemIcon(ctx, 'oil', 420, 362, 52);
  else { ctx.strokeStyle = 'rgba(243,212,137,0.4)'; ctx.setLineDash([4, 5]); ctx.beginPath(); ctx.arc(420, 362, 24, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
  for (const [jx, jc] of [[492, '#7fb3a3'], [528, '#c9a86a']]) {
    ctx.fillStyle = jc; rr(ctx, jx - 14, 352, 28, 40, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; rr(ctx, jx - 9, 358, 7, 26, 3); ctx.fill();
    ctx.fillStyle = '#6d4c2a'; rr(ctx, jx - 15, 344, 30, 10, 3); ctx.fill();
  }
  plaque(ctx, 464, 420, state.inventory.includes('oil') ? 'SHELF' : 'OIL CAN ↑ TAKE IT');
  // desk: logbook, matches, mug, candle glow
  ctx.fillStyle = '#54391e'; rr(ctx, 76, 500, 272, 20, 5); ctx.fill();
  ctx.fillStyle = '#3d2a15'; ctx.fillRect(92, 520, 16, 46); ctx.fillRect(316, 520, 16, 46);
  ctx.fillStyle = '#6d1f1f'; rr(ctx, 104, 452, 104, 50, 5); ctx.fill();
  ctx.fillStyle = '#efe3c2'; rr(ctx, 112, 458, 88, 38, 3); ctx.fill();
  ctx.strokeStyle = 'rgba(74,52,24,0.6)'; ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(120, 468 + i * 10); ctx.lineTo(192 - i * 14, 468 + i * 10); ctx.stroke(); }
  ctx.fillStyle = '#4a3418'; ctx.font = '700 12px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('LOGBOOK', 156, 448);
  if (!state.inventory.includes('matches')) drawItemIcon(ctx, 'matches', 262, 472, 56);
  const glow = ctx.createRadialGradient(322, 452, 4, 322, 452, 90);
  glow.addColorStop(0, 'rgba(255,190,90,0.5)'); glow.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(322, 452, 90, 0, 7); ctx.fill();
  ctx.fillStyle = '#e8dcc0'; rr(ctx, 314, 452, 16, 44, 4); ctx.fill();
  ctx.fillStyle = '#ffb347'; ctx.beginPath(); ctx.ellipse(322, 444, 6, 11, 0, 0, 7); ctx.fill();
  plaque(ctx, 212, 572, state.inventory.includes('matches') ? 'LOGBOOK DESK' : 'MATCHES ON DESK ↑');
}

function drawLens(ctx, state, t) {
  const cx = 744, cy = 250;
  if (state.lampLit) {
    const sweep = Math.sin(t * 0.55) * 0.5;
    for (const dir of [-1, 1]) {
      const grad = ctx.createLinearGradient(cx, cy, cx + dir * 620, cy + sweep * 220);
      grad.addColorStop(0, 'rgba(255,214,120,0.68)'); grad.addColorStop(1, 'rgba(255,214,120,0)');
      ctx.fillStyle = grad; ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + dir * 640, cy + sweep * 240 - 90);
      ctx.lineTo(cx + dir * 640, cy + sweep * 240 + 90);
      ctx.closePath(); ctx.fill();
    }
    const halo = ctx.createRadialGradient(cx, cy, 20, cx, cy, 300);
    halo.addColorStop(0, 'rgba(255,200,100,0.4)'); halo.addColorStop(1, 'rgba(255,200,100,0)');
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(cx, cy, 300, 0, 7); ctx.fill();
  }
  // pedestal column
  ctx.fillStyle = '#2c3e46'; rr(ctx, cx - 26, 392, 52, 34, 6); ctx.fill();
  // brass frame + Fresnel prism rings
  ctx.fillStyle = '#8a6a2f'; rr(ctx, cx - 118, cy - 142, 236, 284, 26); ctx.fill();
  ctx.fillStyle = '#6d5324'; rr(ctx, cx - 106, cy - 130, 212, 260, 20); ctx.fill();
  for (let i = 0; i < 9; i++) {
    const ry = cy - 112 + i * 28;
    const lit = state.lampLit;
    const g = ctx.createLinearGradient(cx - 96, ry, cx + 96, ry);
    if (lit) { g.addColorStop(0, '#b97a1e'); g.addColorStop(0.5, '#ffe9a8'); g.addColorStop(1, '#b97a1e'); }
    else { g.addColorStop(0, '#3d5a63'); g.addColorStop(0.5, '#7d9aa3'); g.addColorStop(1, '#334e57'); }
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(cx, ry, 96 - Math.abs(i - 4) * 5, 15, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(20,30,36,0.55)'; ctx.lineWidth = 2; ctx.stroke();
  }
  // central lamp
  ctx.fillStyle = state.lampLit ? '#fff3c4' : '#22333b';
  ctx.beginPath(); ctx.arc(cx, cy, state.lampLit ? 34 + Math.sin(t * 9) * 2 : 30, 0, 7); ctx.fill();
  ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 5; ctx.stroke();
  if (!state.lampLit) {
    ctx.fillStyle = '#9fc3cf'; ctx.font = '700 11px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('DARK', cx, cy + 4);
  }
  // finial + plaque
  ctx.fillStyle = '#c9973f'; ctx.beginPath(); ctx.arc(cx, cy - 152, 12, 0, 7); ctx.fill();
  plaque(ctx, cx, 404 - 34, state.lampLit ? 'LAMP LIT — BEAM SWEEPING' : 'FRESNEL LENS · UNLIT', state.lampLit ? '#8fe3a0' : '#e8b34b');
}

function drawDialPedestal(ctx, state) {
  const x = 636, y = 416, w = 216, h = 128;
  ctx.fillStyle = '#24363f'; rr(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#e8b34b'; ctx.font = '700 13px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('LAMP DIALS', x + w / 2 - 14, y + 22);
  const marks = ['moon', 'wave', 'star', 'gull'];
  state.dials.forEach((d, i) => {
    const cx = x + 42 + i * 66, cy = y + 66;
    ctx.fillStyle = '#101d24'; ctx.beginPath(); ctx.arc(cx, cy, 27, 0, 7); ctx.fill();
    ctx.strokeStyle = state.dialsOiled ? '#e8b34b' : '#7a5a3a'; ctx.lineWidth = 4; ctx.stroke();
    drawMark(ctx, marks[d], cx, cy, 17);
    ctx.fillStyle = '#9fc3cf'; ctx.font = '700 10px Georgia, serif';
    ctx.fillText(marks[d].toUpperCase(), cx, cy + 42);
  });
  // gear slot indicator
  if (state.gearFitted) drawItemIcon(ctx, 'gear', x + w - 24, y + 24, 30);
  else {
    ctx.strokeStyle = 'rgba(255,157,122,0.8)'; ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.arc(x + w - 24, y + 24, 14, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#ff9d7a'; ctx.font = '800 13px Georgia, serif'; ctx.fillText('?', x + w - 24, y + 29);
  }
}

function drawSafe(ctx, state) {
  const x = 918, y = 196, w = 196, h = 268;
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; rr(ctx, x + 8, y + 10, w, h, 16); ctx.fill();
  const steel = ctx.createLinearGradient(x, y, x + w, y + h);
  steel.addColorStop(0, '#3c4c55'); steel.addColorStop(0.5, '#2a3841'); steel.addColorStop(1, '#1c2830');
  ctx.fillStyle = steel; rr(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = '#8fa6b0'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#141f26'; rr(ctx, x + 16, y + 16, w - 32, h - 32, 12); ctx.fill();
  if (state.safeOpen) {
    ctx.fillStyle = '#0a1218'; rr(ctx, x + 30, y + 40, w - 60, 130, 8); ctx.fill();
    ctx.fillStyle = '#8fe3a0'; ctx.font = '700 16px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('SAFE OPEN', x + w / 2, y + 78);
    ctx.fillStyle = '#9fc3cf'; ctx.font = '13px Georgia, serif';
    ctx.fillText('gear + key taken', x + w / 2, y + 104);
    drawItemIcon(ctx, 'gear', x + 62, y + 140, 36);
    drawItemIcon(ctx, 'key', x + 132, y + 140, 40);
  } else {
    // keypad grid
    ctx.fillStyle = '#0d2b1e'; rr(ctx, x + 44, y + 34, w - 88, 34, 6); ctx.fill();
    ctx.fillStyle = '#7dffb0'; ctx.font = '700 20px monospace'; ctx.textAlign = 'center';
    ctx.fillText(state.keypadEntry.padEnd(4, '–').split('').join(' '), x + w / 2, y + 58);
    ctx.font = '700 15px monospace';
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
      const bx = x + 44 + c * 40, by = y + 82 + r * 38;
      ctx.fillStyle = '#31424d'; rr(ctx, bx, by, 32, 30, 6); ctx.fill();
      ctx.strokeStyle = 'rgba(200,220,228,0.4)'; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = '#e8f2f5';
      ctx.fillText('123456789C0E'[r * 3 + c], bx + 16, by + 20);
    }
  }
  // wheel handle
  ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(x + w / 2, y + h - 34, 20, 0, 7); ctx.stroke();
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3 + 0.5;
    ctx.beginPath(); ctx.moveTo(x + w / 2, y + h - 34);
    ctx.lineTo(x + w / 2 + Math.cos(a) * 20, y + h - 34 + Math.sin(a) * 20); ctx.stroke();
  }
  plaque(ctx, x + w / 2, y - 30, state.safeOpen ? 'SAFE · OPEN' : 'SAFE · KEYPAD LOCK', state.safeOpen ? '#8fe3a0' : '#e8b34b');
}

function drawHatch(ctx, state, t) {
  const x = 906, y = 500, w = 248, h = 124;
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2); ctx.transform(1, 0, -0.12, 0.82, 0, 0); ctx.translate(-w / 2, -h / 2);
  if (state.hatchUnlocked && state.phase === 'won') {
    ctx.fillStyle = '#05090d'; rr(ctx, 0, 0, w, h, 10); ctx.fill();
    ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 4; ctx.stroke();
    // ladder down into dawn light
    ctx.strokeStyle = '#8fa6b0'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(w / 2 - 34, 8); ctx.lineTo(w / 2 - 34, h - 8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(w / 2 + 34, 8); ctx.lineTo(w / 2 + 34, h - 8); ctx.stroke();
    ctx.lineWidth = 5;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(w / 2 - 34, 26 + i * 26); ctx.lineTo(w / 2 + 34, 26 + i * 26); ctx.stroke(); }
    ctx.fillStyle = '#ffe9a8'; ctx.font = '700 15px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('OPEN — DOWN YOU GO', w / 2, h - 10);
  } else {
    const wood = ctx.createLinearGradient(0, 0, 0, h);
    wood.addColorStop(0, '#6d4c2a'); wood.addColorStop(1, '#46301a');
    ctx.fillStyle = wood; rr(ctx, 0, 0, w, h, 10); ctx.fill();
    ctx.strokeStyle = '#2c1e12'; ctx.lineWidth = 4; ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 3;
    for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo((w / 5) * i, 4); ctx.lineTo((w / 5) * i, h - 4); ctx.stroke(); }
    ctx.fillStyle = '#31424d';
    for (const hx of [18, w - 42]) { rr(ctx, hx, 12, 24, 34, 4); ctx.fill(); }
    // hasp + big padlock
    ctx.fillStyle = '#8fa6b0'; rr(ctx, w / 2 - 16, 8, 32, 40, 5); ctx.fill();
    if (state.hatchUnlocked) {
      ctx.strokeStyle = '#d7dde2'; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.arc(w / 2 + 16, 58, 20, Math.PI * 0.9, Math.PI * 2.15); ctx.stroke();
      ctx.fillStyle = '#c9973f'; rr(ctx, w / 2 - 28, 56, 56, 48, 9); ctx.fill();
      ctx.fillStyle = '#5d4517'; ctx.beginPath(); ctx.arc(w / 2, 76, 8, 0, 7); ctx.fill();
      ctx.fillStyle = '#8fe3a0'; ctx.font = '700 14px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('UNLOCKED — CLICK TO ESCAPE', w / 2, h - 10);
    } else {
      ctx.strokeStyle = '#d7dde2'; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.arc(w / 2, 56, 20, Math.PI, 0); ctx.stroke();
      const brass = ctx.createLinearGradient(w / 2 - 28, 56, w / 2 + 28, 104);
      brass.addColorStop(0, '#e8b34b'); brass.addColorStop(1, '#9a742a');
      ctx.fillStyle = brass; rr(ctx, w / 2 - 28, 56, 56, 48, 9); ctx.fill();
      ctx.strokeStyle = '#5d4517'; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = '#3d2c0e'; ctx.beginPath(); ctx.arc(w / 2, 76, 8, 0, 7); ctx.fill();
      ctx.fillRect(w / 2 - 3, 76, 6, 14);
    }
  }
  ctx.restore();
  plaque(ctx, x + w / 2, y - 30, state.hatchUnlocked ? 'HATCH · UNLOCKED' : 'HATCH · PADLOCKED', state.hatchUnlocked ? '#8fe3a0' : '#ff9d7a');
}

export function drawRoom(ctx, state, t, hoverId) {
  drawWallAndFloor(ctx, t);
  drawWindow(ctx, t, state.lampLit);
  drawTideChart(ctx, 362, 112, 204, 196);
  plaque(ctx, 464, 316, 'TIDE CHART · CLUE');
  drawShelfAndDesk(ctx, state);
  drawLens(ctx, state, t);
  drawDialPedestal(ctx, state);
  drawSafe(ctx, state);
  drawHatch(ctx, state, t);
  // hanging lantern, swaying with the tower
  const sway = Math.sin(t * 1.1) * 10;
  ctx.strokeStyle = '#2c1e12'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(596, 52); ctx.lineTo(596 + sway, 116); ctx.stroke();
  const lg = ctx.createRadialGradient(596 + sway, 138, 4, 596 + sway, 138, 80);
  lg.addColorStop(0, 'rgba(255,190,90,0.45)'); lg.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(596 + sway, 138, 80, 0, 7); ctx.fill();
  ctx.fillStyle = '#31424d'; rr(ctx, 596 + sway - 15, 118, 30, 40, 7); ctx.fill();
  ctx.fillStyle = '#ffd76a'; rr(ctx, 596 + sway - 9, 126, 18, 24, 5); ctx.fill();
  // rope coil + crate props
  ctx.strokeStyle = '#a98a5a'; ctx.lineWidth = 7;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(884, 596 - i * 7, 44 - i * 8, 13, 0, 0, 7); ctx.stroke(); }
  ctx.fillStyle = '#5d4023'; rr(ctx, 386, 540, 86, 72, 5); ctx.fill();
  ctx.strokeStyle = '#3d2a15'; ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(386, 540); ctx.lineTo(472, 612); ctx.moveTo(472, 540); ctx.lineTo(386, 612); ctx.stroke();
  ctx.fillStyle = '#e8dcc0'; ctx.font = '700 12px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('LAMP OIL', 429, 580);
  // hover highlight
  const hot = HOTSPOTS.find((h) => h.id === hoverId);
  if (hot) {
    ctx.strokeStyle = 'rgba(255,215,106,0.95)'; ctx.lineWidth = 3.5;
    ctx.setLineDash([10, 6]); ctx.lineDashOffset = -t * 30;
    rr(ctx, hot.x - 5, hot.y - 5, hot.w + 10, hot.h + 10, 16); ctx.stroke();
    ctx.setLineDash([]);
  }
  // vignette for unease
  const vig = ctx.createRadialGradient(640, 350, 380, 640, 350, 820);
  vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(2,8,12,0.55)');
  ctx.fillStyle = vig; ctx.fillRect(0, 52, 1280, 588);
}
