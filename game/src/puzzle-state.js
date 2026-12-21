// Pure puzzle logic for The Lighthouse Keeper's Last Shift.
// No DOM here: the whole escape chain can be driven headlessly by tests.
//
// The chain, in the order a keeper would reason it out:
//   1. The tide chart on the wall (hidden in plain sight) peaks at 4-7-2-8.
//   2. That is the safe keypad code; the safe holds the brass gear + iron key.
//   3. The lamp dials must match the chart's margin marks: moon, wave, star.
//      They are rusted solid until oiled, and the gear must be fitted first.
//   4. Matches light the lamp once the dials agree.
//   5. Only with the beam sweeping the rocks may the hatch be unlocked
//      with the iron key — escaping into the dark helps no one.

export const SAFE_CODE = '4728';
export const DIAL_MARKS = ['moon', 'wave', 'star', 'gull'];
export const DIAL_TARGET = [0, 1, 2]; // moon, wave, star — the chart's margin
export const TIME_LIMIT_SECONDS = 8 * 60;

export function createGame() {
  return {
    phase: 'playing', // playing | won | lost
    secondsLeft: TIME_LIMIT_SECONDS,
    inventory: [], // item ids, in pickup order
    selected: null,
    seenChart: false,
    safeOpen: false,
    keypadEntry: '',
    dials: [3, 2, 1], // gull, star, wave — deliberately wrong
    gearFitted: false,
    dialsOiled: false,
    lampLit: false,
    hatchUnlocked: false,
    progress: 0, // monotonic counter, used by the stall-hint timer
    message: 'The hatch slammed shut behind you. The storm is rising — and a ship is out there.',
  };
}

function say(state, message) { state.message = message; return state; }
function bump(state) { state.progress += 1; return state; }
export function has(state, item) { return state.inventory.includes(item); }

export function pickUp(state, item, message) {
  if (has(state, item)) return say(state, 'You already carry that.');
  state.inventory.push(item);
  return bump(say(state, message));
}

export function examineChart(state) {
  state.seenChart = true;
  return bump(say(state,
    'Tide chart: four high-water peaks — 4, 7, 2, 8. In the margin, three keeper’s marks: moon, wave, star.'));
}

export function pressKeypad(state, digit) {
  if (state.safeOpen) return say(state, 'The safe already stands open.');
  if (digit === 'C') { state.keypadEntry = ''; return say(state, 'Keypad cleared.'); }
  if (digit === 'E') {
    if (state.keypadEntry === SAFE_CODE) {
      state.safeOpen = true;
      state.keypadEntry = '';
      if (!has(state, 'gear')) state.inventory.push('gear');
      if (!has(state, 'key')) state.inventory.push('key');
      return bump(say(state, 'Clunk. Inside: a brass gear and the iron hatch key. You take both.'));
    }
    state.keypadEntry = '';
    return say(state, 'A dull buzz. Wrong code — the chart on the wall knows it.');
  }
  if (state.keypadEntry.length < 4) state.keypadEntry += digit;
  return say(state, `Keypad: ${'•'.repeat(state.keypadEntry.length)}${'–'.repeat(4 - state.keypadEntry.length)}  (E to enter)`);
}

export function useItemOn(state, item, target) {
  if (item === 'oil' && target === 'dials') {
    if (state.dialsOiled) return say(state, 'The dials already turn sweetly.');
    state.dialsOiled = true;
    return bump(say(state, 'Oil seeps into the rust. The lamp dials turn again.'));
  }
  if (item === 'gear' && target === 'dials') {
    if (state.gearFitted) return say(state, 'The brass gear is already meshed.');
    state.gearFitted = true;
    state.inventory = state.inventory.filter((i) => i !== 'gear');
    return bump(say(state, 'The brass gear drops into the lamp mechanism with a satisfying clack.'));
  }
  if (item === 'matches' && target === 'lamp') {
    if (!state.gearFitted) return say(state, 'No gear, no rotation — a still flame warns no ship. Fit the mechanism first.');
    if (!dialsCorrect(state)) return say(state, 'The lens sits at the wrong bearing. Moon, wave, star — as the chart marks them.');
    state.lampLit = true;
    return bump(say(state, 'The lamp catches. The great lens turns, throwing its beam across the rocks. The ship alters course!'));
  }
  if (item === 'key' && target === 'hatch') {
    if (state.hatchUnlocked) return say(state, 'The padlock already hangs open.');
    state.hatchUnlocked = true;
    return bump(say(state, 'The iron key turns. The hatch padlock falls open.'));
  }
  return say(state, 'That does nothing here.');
}

export function dialsCorrect(state) {
  return state.dials.every((v, i) => v === DIAL_TARGET[i]);
}

export function turnDial(state, index) {
  if (!state.gearFitted) return say(state, 'The dial spins freely — the drive gear is missing from the mechanism.');
  if (!state.dialsOiled) return say(state, 'Rusted solid. It needs oil before it will turn.');
  state.dials[index] = (state.dials[index] + 1) % DIAL_MARKS.length;
  const names = state.dials.map((d) => DIAL_MARKS[d]).join(' · ');
  if (dialsCorrect(state)) return bump(say(state, `Dials read ${names}. The lens settles onto the channel bearing. Now — light it.`));
  return say(state, `Dials read ${names}. The chart’s margin said: moon · wave · star.`);
}

export function tryEscape(state) {
  if (!state.hatchUnlocked) return say(state, 'Padlocked. The iron key must be somewhere in this room.');
  if (!state.lampLit) return say(state, 'You could climb down — but the ship is still blind in the storm. Light the lamp first, keeper.');
  state.phase = 'won';
  return bump(say(state, 'Beam sweeping, ship safe, you climb down into the dawn. Last shift — kept.'));
}

export function tick(state, dtSeconds) {
  if (state.phase !== 'playing') return state;
  state.secondsLeft = Math.max(0, state.secondsLeft - dtSeconds);
  if (state.secondsLeft <= 0) {
    state.phase = 'lost';
    state.message = 'Dawn greyed the windows. The ship found the rocks in the dark. Try the shift again.';
  }
  return state;
}

const HINTS = [
  'Hint: the tide chart is not decoration. Read its peaks — and its margin.',
  'Hint: four numbers open the safe. What is inside repairs the lamp and frees the hatch.',
  'Hint: oil the rusted dials, fit the brass gear, then set moon · wave · star.',
  'Hint: matches light a correctly-set lamp. Only then unlock the hatch and climb down.',
];

export function hintFor(state) {
  if (!state.seenChart) return HINTS[0];
  if (!state.safeOpen) return HINTS[1];
  if (!state.lampLit) return HINTS[2];
  return HINTS[3];
}
