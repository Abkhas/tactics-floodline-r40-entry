// FLOODLINE sim: one law, exact arithmetic, no dice anywhere.
// WATER IS CONSERVED. The board has a west half and an east half,
// each with a floodline row. Every unit standing at or below its
// half's line when the flood ticks takes FLOOD_DAMAGE. Opening a
// sluice drops that half's line one row and raises the other
// half's line one row, because the water has to go somewhere.
// Every number on the cover is computed here, live.
'use strict';

const COLS = 9, ROWS = 7, SPLIT = 5; // west cols 0-4, east 5-8
const FLOOD_DAMAGE = 9;

// Cover state: battle 17/46, round 4, Mara to move.
// West line at row 5 (rows 5-6 flooded), east line at row 6
// (row 6 flooded). Mara stands in the west flood next to the
// Drowned Brute, whose intent is printed on its arrow.
function coverState() {
  return {
    battle: 17, round: 4,
    lineWest: 5, lineEast: 6,
    units: [
      { id: 'mara', name: 'MARA', side: 'us', kind: 'spear',
        col: 3, row: 5, hp: 17, maxHp: 26, move: 3, range: 2,
        damage: 11 },
      { id: 'tovin', name: 'TOVIN', side: 'us', kind: 'bow',
        col: 7, row: 5, hp: 14, maxHp: 22, move: 3, range: 4,
        damage: 9 },
      { id: 'ilya', name: 'ILYA', side: 'us', kind: 'keeper',
        col: 1, row: 3, hp: 20, maxHp: 24, move: 2, range: 1,
        damage: 6 },
      { id: 'brute', name: 'DROWNED BRUTE', side: 'foe', kind: 'brute',
        col: 4, row: 4, hp: 84, maxHp: 120, move: 2, range: 1,
        damage: 12 },
      { id: 'eel', name: 'EEL HOUND', side: 'foe', kind: 'eel',
        col: 1, row: 5, hp: 18, maxHp: 30, move: 4, range: 1,
        damage: 7 },
      { id: 'heron', name: 'HERON', side: 'foe', kind: 'heron',
        col: 8, row: 1, hp: 16, maxHp: 16, move: 3, range: 5,
        damage: 7 },
    ],
    intents: [
      { from: 'brute', to: 'mara', damage: 12 },
      { from: 'heron', to: 'ilya', damage: 7 },
    ],
    rock: { col: 3, row: 2 },
    sluiceWest: { col: 0, row: 3 },
    sluiceEast: { col: 8, row: 6 },
  };
}

function unit(state, id) {
  return state.units.find(u => u.id === id);
}
function lineFor(state, col) {
  return col < SPLIT ? state.lineWest : state.lineEast;
}
function isFlooded(state, col, row) {
  return row >= lineFor(state, col);
}
function floodDamage(state, u) {
  return isFlooded(state, u.col, u.row) ? FLOOD_DAMAGE : 0;
}

// Tiles Mara can reach this turn: Manhattan diamond of her move,
// clipped to the board, minus occupied tiles. The blue overlay on
// the cover is exactly this set.
function moveTiles(state, u) {
  const out = [];
  for (let c = 0; c < COLS; c++) {
    for (let r = 0; r < ROWS; r++) {
      const d = Math.abs(c - u.col) + Math.abs(r - u.row);
      if (d === 0 || d > u.move) continue;
      if (state.units.some(o => o.col === c && o.row === r)) continue;
      out.push({ col: c, row: r, dist: d });
    }
  }
  return out;
}

// Tiles inside Mara's spear range: the red overlay. The Brute's
// tile is in it, which is why staying has a price worth paying.
function rangeTiles(state, u) {
  const out = [];
  for (let c = 0; c < COLS; c++) {
    for (let r = 0; r < ROWS; r++) {
      const d = Math.abs(c - u.col) + Math.abs(r - u.row);
      if (d >= 1 && d <= u.range) out.push({ col: c, row: r, dist: d });
    }
  }
  return out;
}

// The three priced answers, computed from the cover state.
// 1 END TURN blind: Brute intent 12, then flood 9. Mara 17 dies.
//    The Eel Hound also floods, 18 -> 9, which is no comfort.
// 2 MOVE Mara to the dry rock: she keeps 17, the Brute retargets
//    the nearest dry hero, Tovin 14 -> 2, and her spear no longer
//    reaches the Brute. Eel still floods to 9.
// 3 OPEN THE WEST SLUICE (Ilya's action): west line drops to
//    row 6, east line rises to row 5. Mara is dry and takes only
//    the Brute's 12, living at 5. But the water goes east: Tovin
//    floods 14 -> 5, the Eel Hound is saved dry at 18, and the
//    Heron Archer's intent lands on Ilya, 20 -> 13.
function pricedOptions(state) {
  const mara = unit(state, 'mara'), tovin = unit(state, 'tovin');
  const ilya = unit(state, 'ilya'), eel = unit(state, 'eel');
  const brute = unit(state, 'brute');
  const bruteHit = state.intents.find(i => i.from === 'brute').damage;
  const heronHit = state.intents.find(i => i.from === 'heron').damage;
  const maraFlood = floodDamage(state, mara);
  const eelFlood = floodDamage(state, eel);
  const after = {
    lineWest: state.lineWest + 1, lineEast: state.lineEast - 1,
  };
  const maraDryAfter = !isFlooded(
    { lineWest: after.lineWest, lineEast: after.lineEast },
    mara.col, mara.row);
  const tovinWetAfter = isFlooded(
    { lineWest: after.lineWest, lineEast: after.lineEast },
    tovin.col, tovin.row);
  const eelDryAfter = !isFlooded(
    { lineWest: after.lineWest, lineEast: after.lineEast },
    eel.col, eel.row);
  return [
    { n: 1, name: 'END TURN',
      mara: mara.hp - bruteHit - maraFlood,
      eel: eel.hp - eelFlood,
      text: 'Brute ' + bruteHit + ' + flood ' + maraFlood +
        ' — Mara ' + mara.hp + ' dies' },
    { n: 2, name: 'MOVE MARA TO THE ROCK',
      mara: mara.hp, tovin: tovin.hp - bruteHit,
      eel: eel.hp - eelFlood,
      text: 'Mara safe at ' + mara.hp + ', Brute retargets ' +
        'Tovin ' + tovin.hp + ' -> ' + (tovin.hp - bruteHit) },
    { n: 3, name: 'OPEN THE WEST SLUICE',
      mara: mara.hp - bruteHit - (maraDryAfter ? 0 : maraFlood),
      tovin: tovin.hp - (tovinWetAfter ? FLOOD_DAMAGE : 0),
      eel: eel.hp - (eelDryAfter ? 0 : eelFlood),
      ilya: ilya.hp - heronHit,
      lineWest: after.lineWest, lineEast: after.lineEast,
      text: 'Mara dry at ' + (mara.hp - bruteHit) +
        ', water rises east: Tovin ' + tovin.hp + ' -> ' +
        (tovin.hp - FLOOD_DAMAGE) + ', Eel saved at ' + eel.hp },
  ];
}

// Turn order strip: heroes and foes interleaved by speed, with
// the flood tick printed where it lands in the round.
function turnOrder(state) {
  return [
    { id: 'mara', label: 'MARA', note: 'move 3' },
    { id: 'brute', label: 'BRUTE', note: 'hits 12' },
    { id: 'flood', label: 'FLOOD', note: 'below line -9' },
    { id: 'tovin', label: 'TOVIN', note: 'bow rng 4' },
    { id: 'heron', label: 'HERON', note: 'hits 7' },
    { id: 'eel', label: 'EEL', note: 'move 4' },
    { id: 'ilya', label: 'ILYA', note: 'sluice' },
  ];
}

if (typeof module !== 'undefined') {
  module.exports = { COLS, ROWS, SPLIT, FLOOD_DAMAGE, coverState,
    unit, lineFor, isFlooded, floodDamage, moveTiles, rangeTiles,
    pricedOptions, turnOrder };
}
