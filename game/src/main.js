// FLOODLINE main: keyboard and mouse. 1/2/3 take the priced
// option, E ends the turn (option 1, negative-EV by design),
// U undo, C codex, M ledger, Esc back to the battle. Clicking a
// blue tile moves Mara there. Static files, no network request.
'use strict';

let mode = 'cover';
const params = new URLSearchParams(location.search);
if (params.get('shot')) mode = params.get('shot');
draw(mode);

function show(next) {
  mode = next;
  draw(mode);
}

document.addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (k === '1' || k === 'e') show('resolved');
  else if (k === '2' || k === '3') show('resolved');
  else if (k === 'u' || k === 'escape') show('cover');
  else if (k === 'c') show('codex');
  else if (k === 'm') show('ledger');
});

cv.addEventListener('click', e => {
  if (mode !== 'cover') { show('cover'); return; }
  const rect = cv.getBoundingClientRect();
  const x = (e.clientX - rect.left) * (1024 / rect.width);
  const y = (e.clientY - rect.top) * (640 / rect.height);
  const col = Math.floor((x - BX) / TW);
  const row = Math.floor((y - BY) / TH);
  const state = coverState();
  const mara = unit(state, 'mara');
  const legal = moveTiles(state, mara)
    .some(t => t.col === col && t.row === row);
  if (legal) show('resolved');
});
