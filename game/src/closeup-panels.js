// Close-up panels: the keeper leans in. The room stays dimly visible
// behind each panel, so it never stops feeling like one small room.
import { rr, plaque, drawMark, drawTideChart, drawItemIcon } from './room-art.js';
import { DIAL_MARKS, dialsCorrect } from './puzzle-state.js';

export const KEYPAD_BUTTONS = [];
export const DIAL_BUTTONS = [];

function panelShell(ctx, x, y, w, h, title) {
  ctx.fillStyle = 'rgba(4,10,14,0.72)'; ctx.fillRect(0, 52, 1280, 588);
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; rr(ctx, x + 10, y + 14, w, h, 20); ctx.fill();
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#1e3a46'); g.addColorStop(1, '#12262e');
  ctx.fillStyle = g; rr(ctx, x, y, w, h, 20); ctx.fill();
  ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#f3d489'; ctx.font = '700 24px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText(title, x + w / 2, y + 40);
  plaque(ctx, x + w / 2, y + h - 38, 'ESC / CLICK OUTSIDE TO STEP BACK');
}

export function drawChartPanel(ctx) {
  panelShell(ctx, 300, 84, 680, 520, 'THE TIDE CHART — HIDDEN IN PLAIN SIGHT');
  drawTideChart(ctx, 370, 140, 540, 380, true);
}

export function drawLogPanel(ctx) {
  panelShell(ctx, 330, 110, 620, 470, 'KEEPER’S LOGBOOK — LAST ENTRY');
  ctx.fillStyle = '#efe3c2'; rr(ctx, 390, 170, 500, 330, 8); ctx.fill();
  ctx.strokeStyle = '#8a6d3b'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#4a3418'; ctx.textAlign = 'left';
  ctx.font = 'italic 21px Georgia, serif';
  const lines = [
    'Storm rising. Hatch latch is faulty —',
    'it will slam and padlock itself.',
    '',
    'Safe code is the tide, as ever:',
    'read the peaks left to right.',
    '',
    'Dials rust if I forget the oil.',
    'Bearing marks are on the chart:',
    'moon, then wave, then star.',
    '',
    'Light her before you leave her.',
    '— E. Wren, keeper, 41 years',
  ];
  lines.forEach((line, i) => ctx.fillText(line, 430, 216 + i * 27));
}

export function drawKeypadPanel(ctx, state) {
  panelShell(ctx, 390, 76, 500, 540, 'SAFE — FOUR-DIGIT KEYPAD');
  const x = 470, y = 130, w = 340, h = 420;
  const steel = ctx.createLinearGradient(x, y, x + w, y + h);
  steel.addColorStop(0, '#3c4c55'); steel.addColorStop(1, '#1c2830');
  ctx.fillStyle = steel; rr(ctx, x, y, w, h, 18); ctx.fill();
  ctx.strokeStyle = '#8fa6b0'; ctx.lineWidth = 3; ctx.stroke();
  if (state.safeOpen) {
    ctx.fillStyle = '#0a1218'; rr(ctx, x + 36, y + 50, w - 72, 220, 10); ctx.fill();
    ctx.fillStyle = '#8fe3a0'; ctx.font = '700 26px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('SAFE OPEN', x + w / 2, y + 110);
    drawItemIcon(ctx, 'gear', x + 110, y + 190, 84);
    drawItemIcon(ctx, 'key', x + 235, y + 190, 92);
    ctx.fillStyle = '#9fc3cf'; ctx.font = '17px Georgia, serif';
    ctx.fillText('brass gear + iron hatch key — taken', x + w / 2, y + 310);
    KEYPAD_BUTTONS.length = 0;
    return;
  }
  // display
  ctx.fillStyle = '#0d2b1e'; rr(ctx, x + 60, y + 36, w - 120, 58, 9); ctx.fill();
  ctx.strokeStyle = '#2e7d52'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#7dffb0'; ctx.font = '700 38px monospace'; ctx.textAlign = 'center';
  const shown = state.keypadEntry.padEnd(4, '–').split('').join(' ');
  ctx.fillText(shown, x + w / 2, y + 76);
  ctx.fillStyle = '#9fc3cf'; ctx.font = '15px Georgia, serif';
  ctx.fillText('the tide chart knows the code · keys 0–9, Enter = E', x + w / 2, y + 122);
  KEYPAD_BUTTONS.length = 0;
  const keys = '123456789C0E';
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
    const bx = x + 62 + c * 78, by = y + 146 + r * 66, bw = 64, bh = 54;
    const key = keys[r * 3 + c];
    KEYPAD_BUTTONS.push({ key, x: bx, y: by, w: bw, h: bh });
    ctx.fillStyle = key === 'E' ? '#2e7d52' : key === 'C' ? '#7a2e22' : '#31424d';
    rr(ctx, bx, by, bw, bh, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(220,240,248,0.5)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#f2f8fa'; ctx.font = '700 26px monospace';
    ctx.fillText(key, bx + bw / 2, by + 36);
  }
}

export function drawDialPanel(ctx, state, t) {
  panelShell(ctx, 270, 92, 740, 500, 'LAMP MECHANISM — THREE BEARING DIALS');
  const x = 330, y = 160, w = 620, h = 330;
  ctx.fillStyle = '#16282f'; rr(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = '#5d7d88'; ctx.lineWidth = 2; ctx.stroke();
  // gear slot
  if (state.gearFitted) {
    ctx.save(); ctx.translate(x + 78, y + 84); ctx.rotate(t * (state.lampLit ? 1.4 : 0.15));
    ctx.translate(-(x + 78), -(y + 84));
    drawItemIcon(ctx, 'gear', x + 78, y + 84, 96); ctx.restore();
    ctx.fillStyle = '#8fe3a0'; ctx.font = '700 14px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('GEAR FITTED', x + 78, y + 152);
  } else {
    ctx.strokeStyle = '#ff9d7a'; ctx.setLineDash([7, 6]); ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x + 78, y + 84, 44, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#ff9d7a'; ctx.font = '800 30px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('?', x + 78, y + 95);
    ctx.font = '700 14px Georgia, serif'; ctx.fillText('GEAR MISSING', x + 78, y + 152);
  }
  ctx.fillStyle = state.dialsOiled ? '#8fe3a0' : '#ff9d7a';
  ctx.font = '700 15px Georgia, serif';
  ctx.fillText(state.dialsOiled ? 'DIALS OILED ✓' : 'DIALS RUSTED — NEED OIL', x + 78, y + 196);
  if (!state.dialsOiled) drawItemIcon(ctx, 'oil', x + 78, y + 258, 62);
  // the three dials
  DIAL_BUTTONS.length = 0;
  const names = ['FIRST', 'SECOND', 'THIRD'];
  state.dials.forEach((d, i) => {
    const cx = x + 250 + i * 150, cy = y + 140;
    DIAL_BUTTONS.push({ index: i, x: cx - 62, y: cy - 62, w: 124, h: 150 });
    ctx.fillStyle = '#0c171d'; ctx.beginPath(); ctx.arc(cx, cy, 60, 0, 7); ctx.fill();
    ctx.strokeStyle = state.dialsOiled ? '#e8b34b' : '#7a5a3a'; ctx.lineWidth = 7; ctx.stroke();
    for (let k = 0; k < 12; k++) {
      const a = (k * Math.PI) / 6;
      ctx.strokeStyle = 'rgba(232,179,75,0.6)'; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 48, cy + Math.sin(a) * 48);
      ctx.lineTo(cx + Math.cos(a) * 56, cy + Math.sin(a) * 56);
      ctx.stroke();
    }
    drawMark(ctx, DIAL_MARKS[d], cx, cy, 34);
    ctx.fillStyle = '#f3d489'; ctx.font = '700 17px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(DIAL_MARKS[d].toUpperCase(), cx, cy + 92);
    ctx.fillStyle = '#9fc3cf'; ctx.font = '13px Georgia, serif';
    ctx.fillText(`${names[i]} DIAL · CLICK`, cx, cy + 114);
  });
  // target reminder + verdict
  ctx.fillStyle = '#9fc3cf'; ctx.font = 'italic 17px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('chart margin:  moon  ·  wave  ·  star', x + w / 2 + 60, y + h - 44);
  if (dialsCorrect(state) && state.gearFitted) {
    plaque(ctx, x + w / 2 + 60, y + h - 34, state.lampLit ? 'LAMP LIT ✓' : 'BEARING TRUE — LIGHT IT WITH MATCHES', '#8fe3a0');
  }
}
