// The Lighthouse Keeper's Last Shift — input, HUD, inventory and loop.
// Click hotspots to examine / take; select an inventory item, then click
// where to use it. Keys: 0-9 + Enter on the keypad, Esc steps back,
// H asks for a hint, R restarts after dawn or escape.
import {
  createGame, pickUp, examineChart, pressKeypad, useItemOn, turnDial,
  tryEscape, tick, hintFor, has,
} from './puzzle-state.js';
import { drawRoom, HOTSPOTS, rr, plaque, drawItemIcon } from './room-art.js';
import {
  drawChartPanel, drawLogPanel, drawKeypadPanel, drawDialPanel,
  KEYPAD_BUTTONS, DIAL_BUTTONS,
} from './closeup-panels.js';
import { ensureAudio, sfx } from './audio-synth.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const W = 1280, H = 720;
canvas.width = W; canvas.height = H;

let state = createGame();
let panel = null; // null | chart | log | keypad | dials
let hoverId = null;
let hoverSlot = -1;
let hintText = '';
let hintUntil = 0;
let lastProgress = 0;
let lastProgressAt = performance.now();
let shake = 0;
let started = false;

const ITEM_NAMES = { oil: 'Oil can', matches: 'Matches', gear: 'Gear', key: 'Hatch key' };
const ITEM_USE_HINT = {
  oil: 'Oil can selected — click the lamp dials.',
  matches: 'Matches selected — click the Fresnel lens (once dials are true).',
  gear: 'Brass gear selected — click the lamp dials to fit it.',
  key: 'Iron key selected — click the hatch padlock.',
};

function objective() {
  if (state.phase === 'won') return 'Escaped — ship safe, keeper free.';
  if (state.phase === 'lost') return 'Dawn came. Press R to retake the shift.';
  if (!state.seenChart) return 'Objective: find a way out — start by looking around.';
  if (!state.safeOpen) return 'Objective: open the safe (the chart knows the code).';
  if (!state.lampLit) return 'Objective: repair + set the lamp dials, then light the lamp.';
  if (!state.hatchUnlocked) return 'Objective: unlock the hatch with the iron key.';
  return 'Objective: climb down the hatch.';
}

function noteProgress() {
  if (state.progress !== lastProgress) {
    lastProgress = state.progress;
    lastProgressAt = performance.now();
    hintText = '';
  }
}

function showHint() {
  hintText = hintFor(state);
  hintUntil = performance.now() + 9000;
  lastProgressAt = performance.now();
}

// ---- actions -------------------------------------------------------------
function clickHotspot(id) {
  const sel = state.selected;
  if (sel) {
    const target = { dials: 'dials', lamp: 'lamp', hatch: 'hatch' }[id];
    if (target) {
      const before = state.progress;
      useItemOn(state, sel, target);
      if (state.progress > before) {
        if (sel === 'oil') sfx.oil();
        else if (sel === 'gear') sfx.clack();
        else if (sel === 'matches') sfx.match();
        else if (sel === 'key') sfx.unlock();
        state.selected = null; // a spent action deselects, so the next click is fresh
      } else { sfx.denied(); shake = 6; }
      noteProgress();
      return;
    }
    state.selected = null;
  }
  switch (id) {
    case 'chart':
      examineChart(state); panel = 'chart'; sfx.click(); break;
    case 'shelf':
      if (!has(state, 'oil')) { pickUp(state, 'oil', 'Taken: the oil can, still half full. Rusted mechanisms fear it.'); sfx.pickup(); }
      else { state.message = 'Jars of lamp wicks and spare mantles. Nothing else you need.'; sfx.click(); }
      break;
    case 'desk':
      if (!has(state, 'matches')) { pickUp(state, 'matches', 'Taken: a dry box of matches.'); sfx.pickup(); }
      else { panel = 'log'; sfx.click(); }
      break;
    case 'safe':
      panel = 'keypad'; sfx.click();
      if (!state.safeOpen) state.message = 'A four-digit keypad. Keepers hide codes in plain sight…';
      break;
    case 'dials':
      panel = 'dials'; sfx.click();
      state.message = state.gearFitted
        ? 'Three bearing dials. The chart margin said: moon · wave · star.'
        : 'The mechanism is missing its brass gear — and the dials look rusted.';
      break;
    case 'lamp':
      state.message = state.lampLit
        ? 'The beam sweeps the rocks. Out there, the ship is turning away.'
        : 'The great lens, dark. Set the dials true, then bring a flame.';
      sfx.click(); break;
    case 'hatch': {
      const before = state.phase;
      tryEscape(state);
      if (state.phase === 'won' && before !== 'won') sfx.win();
      else if (!state.hatchUnlocked) { sfx.denied(); shake = 6; }
      break;
    }
    case 'window':
      state.message = state.lampLit
        ? 'The ship’s lights swing away from the rocks. She’ll make the channel.'
        : 'A ship is feeling for the channel, blind. She needs your beam.';
      sfx.thunder(); break;
    default: break;
  }
  noteProgress();
}

function inventorySlotRect(i) { return { x: 330 + i * 92, y: 650, w: 80, h: 58 }; }

function pointerPos(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}
const inside = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;

canvas.addEventListener('pointermove', (event) => {
  const p = pointerPos(event);
  hoverId = panel ? null : (HOTSPOTS.find((h) => inside(p, h))?.id ?? null);
  hoverSlot = state.inventory.findIndex((_, i) => inside(p, inventorySlotRect(i)));
  canvas.style.cursor = hoverId || hoverSlot >= 0 || panel ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', (event) => {
  ensureAudio();
  const p = pointerPos(event);
  if (state.phase !== 'playing') {
    if (p.y > 560 && p.y < 630 && p.x > 490 && p.x < 790) restart();
    return;
  }
  if (!started) { started = true; lastProgressAt = performance.now(); }
  // inventory first (works even with a panel open, e.g. oil on dials)
  const slot = state.inventory.findIndex((_, i) => inside(p, inventorySlotRect(i)));
  if (slot >= 0) {
    const item = state.inventory[slot];
    state.selected = state.selected === item ? null : item;
    state.message = state.selected ? ITEM_USE_HINT[item] : `${ITEM_NAMES[item]} put away.`;
    sfx.click();
    return;
  }
  if (panel === 'keypad') {
    const btn = KEYPAD_BUTTONS.find((b) => inside(p, b));
    if (btn) { pressKeypadKey(btn.key); return; }
    panel = null; return;
  }
  if (panel === 'dials') {
    const dial = DIAL_BUTTONS.find((b) => inside(p, b));
    if (dial) {
      if (state.selected) { clickHotspot('dials'); return; }
      const before = state.dials[dial.index];
      turnDial(state, dial.index);
      if (state.dials[dial.index] !== before) sfx.ratchet(); else { sfx.denied(); shake = 5; }
      noteProgress(); return;
    }
    if (state.selected) { clickHotspot('dials'); return; }
    panel = null; return;
  }
  if (panel) { panel = null; return; }
  const hot = HOTSPOTS.find((h) => inside(p, h));
  if (hot) clickHotspot(hot.id);
  else if (p.x > 1090 && p.y < 52) showHint();
});

function pressKeypadKey(key) {
  const wasOpen = state.safeOpen;
  pressKeypad(state, key);
  if (state.safeOpen && !wasOpen) { sfx.safeOpen(); }
  else if (key === 'E') { sfx.denied(); shake = 7; }
  else sfx.keypad();
  noteProgress();
}

function restart() {
  state = createGame();
  panel = null; hintText = ''; lastProgress = 0;
  lastProgressAt = performance.now(); started = true;
}

window.addEventListener('keydown', (event) => {
  ensureAudio();
  if (event.key === 'Escape') { panel = null; state.selected = null; }
  else if (event.key === 'h' || event.key === 'H') showHint();
  else if ((event.key === 'r' || event.key === 'R') && state.phase !== 'playing') restart();
  else if (panel === 'keypad') {
    if (/^[0-9]$/.test(event.key)) pressKeypadKey(event.key);
    else if (event.key === 'Enter') pressKeypadKey('E');
    else if (event.key === 'Backspace') pressKeypadKey('C');
  }
});

// ---- HUD -----------------------------------------------------------------
function drawHud(t) {
  ctx.fillStyle = '#0b1a21'; ctx.fillRect(0, 0, W, 52);
  ctx.fillStyle = '#e8b34b'; ctx.font = '700 21px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText('⚓ THE LIGHTHOUSE KEEPER’S LAST SHIFT', 18, 34);
  ctx.fillStyle = '#cfe3ea'; ctx.font = 'italic 15.5px Georgia, serif';
  ctx.fillText(objective(), 520, 34);
  const mins = Math.floor(state.secondsLeft / 60);
  const secs = Math.floor(state.secondsLeft % 60);
  const urgent = state.secondsLeft < 90 && state.phase === 'playing';
  ctx.fillStyle = urgent && Math.floor(t * 2) % 2 ? '#ff7a5c' : '#f3d489';
  ctx.font = '700 22px monospace'; ctx.textAlign = 'right';
  ctx.fillText(`🌅 ${mins}:${String(secs).padStart(2, '0')}`, 1080, 35);
  ctx.fillStyle = '#31424d'; rr(ctx, 1100, 10, 162, 32, 8); ctx.fill();
  ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = '#f3d489'; ctx.font = '700 15px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('HINT  (H)', 1181, 31);
}

function drawInventoryAndMessage() {
  ctx.fillStyle = '#0b1a21'; ctx.fillRect(0, 640, W, 80);
  ctx.strokeStyle = 'rgba(201,151,63,0.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 640); ctx.lineTo(W, 640); ctx.stroke();
  ctx.fillStyle = '#e8b34b'; ctx.font = '700 14px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText('INVENTORY', 18, 664);
  ctx.fillStyle = '#8fb2be'; ctx.font = '12.5px Georgia, serif';
  ctx.fillText('click item, then click where', 18, 684);
  ctx.fillText('to use it', 18, 700);
  for (let i = 0; i < 4; i++) {
    const r = inventorySlotRect(i);
    const item = state.inventory[i];
    ctx.fillStyle = item && state.selected === item ? '#3d2c0e' : '#16282f';
    rr(ctx, r.x, r.y, r.w, r.h, 10); ctx.fill();
    ctx.strokeStyle = item && state.selected === item ? '#ffd76a' : i === hoverSlot ? '#e8b34b' : '#3d5a63';
    ctx.lineWidth = item && state.selected === item ? 3.5 : 2; ctx.stroke();
    if (item) {
      drawItemIcon(ctx, item, r.x + r.w / 2, r.y + 22, 34);
      ctx.fillStyle = '#f3d489'; ctx.font = '700 11.5px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText(ITEM_NAMES[item].toUpperCase(), r.x + r.w / 2, r.y + 52);
    } else {
      ctx.fillStyle = 'rgba(143,178,190,0.4)'; ctx.font = '20px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('·', r.x + r.w / 2, r.y + 36);
    }
  }
  // narration / message, right of the slots
  ctx.fillStyle = '#e9e2c8'; ctx.font = 'italic 17px Georgia, serif'; ctx.textAlign = 'left';
  wrapText(state.message, 730, 668, 530, 22, 3);
  if (hintText && performance.now() < hintUntil) {
    ctx.fillStyle = 'rgba(20,34,20,0.92)'; rr(ctx, 240, 596, 800, 36, 10); ctx.fill();
    ctx.strokeStyle = '#8fe3a0'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#c9f2d2'; ctx.font = '16px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(hintText, 640, 619);
  }
}

function wrapText(text, x, y, maxWidth, lineHeight, maxLines) {
  const words = text.split(' ');
  let line = ''; let lines = 0;
  for (const word of words) {
    if (ctx.measureText(`${line} ${word}`).width > maxWidth && line) {
      ctx.fillText(line, x, y + lines * lineHeight); lines++; line = word;
      if (lines >= maxLines) return;
    } else line = line ? `${line} ${word}` : word;
  }
  if (line && lines < maxLines) ctx.fillText(line, x, y + lines * lineHeight);
}

function drawEndOverlay(t) {
  ctx.fillStyle = state.phase === 'won' ? 'rgba(20,26,10,0.45)' : 'rgba(10,10,16,0.62)';
  ctx.fillRect(0, 52, W, 588);
  ctx.textAlign = 'center';
  ctx.fillStyle = state.phase === 'won' ? '#ffe9a8' : '#cfe3ea';
  ctx.font = '800 54px Georgia, serif';
  ctx.fillText(state.phase === 'won' ? 'LAST SHIFT — KEPT' : 'DAWN CAME FIRST', 640, 300);
  ctx.font = 'italic 21px Georgia, serif'; ctx.fillStyle = '#e9e2c8';
  const sub = state.phase === 'won'
    ? `Beam sweeping, ship safe, hatch open — with ${Math.floor(state.secondsLeft / 60)}:${String(Math.floor(state.secondsLeft % 60)).padStart(2, '0')} to spare.`
    : 'The ship found the rocks in the dark. The chart still knows the way.';
  ctx.fillText(sub, 640, 344);
  ctx.fillStyle = '#2e7d52'; rr(ctx, 490, 560, 300, 58, 12); ctx.fill();
  ctx.strokeStyle = '#8fe3a0'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#eaffef'; ctx.font = '700 21px Georgia, serif';
  ctx.fillText('↻  RETAKE THE SHIFT (R)', 640, 597);
}

// ---- screenshot staging (?shot=cover|keypad|dial|escape) -----------------
function stageShot(name) {
  started = true;
  if (name === 'cover') {
    state.seenChart = true; state.safeOpen = true;
    state.inventory = ['oil', 'matches', 'gear', 'key'];
    state.secondsLeft = 342;
    state.message = 'Safe open: gear and key in hand. Now oil the dials, fit the gear — moon, wave, star.';
  } else if (name === 'keypad') {
    state.seenChart = true; state.inventory = ['oil', 'matches'];
    state.keypadEntry = '47'; state.secondsLeft = 401; panel = 'keypad';
    state.message = 'Four peaks on the tide chart… 4, 7 — and then?';
  } else if (name === 'dial') {
    state.seenChart = true; state.safeOpen = true;
    state.inventory = ['oil', 'matches', 'key'];
    state.gearFitted = true; state.dialsOiled = true; state.dials = [0, 1, 3];
    state.secondsLeft = 288; panel = 'dials';
    state.message = 'Moon, wave… one dial still wrong. The chart margin knows.';
  } else if (name === 'escape') {
    state.seenChart = true; state.safeOpen = true;
    state.inventory = ['oil', 'matches', 'key'];
    state.gearFitted = true; state.dialsOiled = true; state.dials = [0, 1, 2];
    state.lampLit = true; state.hatchUnlocked = true; state.phase = 'won';
    state.secondsLeft = 196;
    state.message = 'Beam sweeping, ship safe, you climb down into the dawn. Last shift — kept.';
  }
}
const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot);

// ---- loop ----------------------------------------------------------------
let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  const t = now / 1000;
  if (started && state.phase === 'playing' && !shot) {
    const before = state.phase;
    tick(state, dt);
    if (state.phase === 'lost' && before !== 'lost') sfx.lose();
    // a hint only when the keeper has truly stalled
    if (now - lastProgressAt > 45000) showHint();
  }
  ctx.save();
  if (shake > 0) { ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake); shake *= 0.82; if (shake < 0.4) shake = 0; }
  drawRoom(ctx, state, t, hoverId);
  ctx.restore();
  if (panel === 'chart') drawChartPanel(ctx);
  else if (panel === 'log') drawLogPanel(ctx);
  else if (panel === 'keypad') drawKeypadPanel(ctx, state);
  else if (panel === 'dials') drawDialPanel(ctx, state, t);
  if (state.phase !== 'playing') drawEndOverlay(t);
  drawHud(t);
  drawInventoryAndMessage();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// exposed for the headless smoke test
window.__game = {
  get state() { return state; },
  get panel() { return panel; },
  clickHotspot, pressKeypadKey,
  select(item) { state.selected = item; },
  turnDialAt(i) { turnDial(state, i); noteProgress(); },
  restart,
};
