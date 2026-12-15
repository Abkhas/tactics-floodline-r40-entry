// FLOODLINE render: spacious board, visible anatomy. The grid is
// most of the frame: coordinates, Mara's blue move overlay, her
// red spear range, the dashed floodlines, intent arrows with
// their numbers, a turn-order strip and an action bar. The right
// panel carries one headline, one giant KPI and three priced
// options. Nothing else competes with the decision.
'use strict';

const cv = document.getElementById('cv');
const ctx = cv.getContext('2d');
const INK = '#0e212b', CREAM = '#f6ecd4', PAPER = '#e9dcc0';
const WATER = '#1d6f8e', WATER_HI = '#35a3c7', RED = '#c0392b';
const GOLD = '#e8a33a', TEAL = '#1f7a6d', MOVE = 'rgba(53,163,199,0.45)';
const RANGE = 'rgba(192,57,43,0.40)';

function tx(s, x, y, size, color, weight, align) {
  ctx.fillStyle = color;
  ctx.font = (weight || 700) + ' ' + size + 'px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}
function rr(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function poly(pts, fill) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}
function disc(x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill();
}
function ellipse(x, y, rx, ry, fill) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill();
}
function line(x0, y0, x1, y1, color, w, dash) {
  ctx.strokeStyle = color; ctx.lineWidth = w;
  ctx.setLineDash(dash || []);
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  ctx.setLineDash([]);
}
function arrow(x0, y0, x1, y1, color, w, dash) {
  line(x0, y0, x1, y1, color, w, dash);
  const a = Math.atan2(y1 - y0, x1 - x0);
  poly([[x1, y1],
    [x1 - 16 * Math.cos(a - 0.42), y1 - 16 * Math.sin(a - 0.42)],
    [x1 - 16 * Math.cos(a + 0.42), y1 - 16 * Math.sin(a + 0.42)]], color);
}

// Board geometry: 9 x 7 tiles, board is ~62% of the frame width.
const BX = 40, BY = 118, TW = 66, TH = 59;
function tileX(c) { return BX + c * TW; }
function tileY(r) { return BY + r * TH; }
function tileCx(c) { return BX + c * TW + TW / 2; }
function tileCy(r) { return BY + r * TH + TH / 2; }

function drawBoard(state, opts) {
  opts = opts || {};
  // Tiles: dry stone above the line, water below it.
  for (let c = 0; c < COLS; c++) {
    for (let r = 0; r < ROWS; r++) {
      const wet = isFlooded(state, c, r);
      ctx.fillStyle = wet ? WATER : ((c + r) % 2 ? '#cdbb92' : '#ddcda6');
      ctx.fillRect(tileX(c), tileY(r), TW, TH);
      if (wet) {
        ctx.strokeStyle = 'rgba(246,236,212,0.35)'; ctx.lineWidth = 2;
        ctx.beginPath();
        for (let x = 0; x <= TW; x += 6) {
          const y = tileY(r) + TH * 0.62 + Math.sin((x + c * 20) / 9) * 3;
          if (x === 0) ctx.moveTo(tileX(c) + x, y);
          else ctx.lineTo(tileX(c) + x, y);
        }
        ctx.stroke();
      }
    }
  }
  // Mara's move overlay (blue) and spear range (red), from sim.
  const mara = unit(state, 'mara');
  if (!opts.noOverlay) {
    for (const t of moveTiles(state, mara)) {
      ctx.fillStyle = MOVE;
      ctx.fillRect(tileX(t.col) + 3, tileY(t.row) + 3, TW - 6, TH - 6);
      disc(tileCx(t.col), tileCy(t.row), 5, 'rgba(255,255,255,0.85)');
    }
    for (const t of rangeTiles(state, mara)) {
      ctx.fillStyle = RANGE;
      ctx.fillRect(tileX(t.col) + 3, tileY(t.row) + 3, TW - 6, TH - 6);
    }
  }
  // Reed tufts: sparse terrain, board stays spacious.
  for (const [c, r] of [[0, 0], [6, 0], [8, 3], [5, 1], [1, 1]]) {
    const x = tileCx(c), y = tileY(r) + TH - 8;
    for (const dx of [-12, 0, 12]) {
      line(x + dx, y, x + dx * 1.4, y - 34, '#7a8a4a', 4);
      ellipse(x + dx * 1.4, y - 40, 5, 11, '#8a5a2b');
    }
  }
  // Grid lines + coordinates.
  ctx.strokeStyle = 'rgba(14,33,43,0.55)'; ctx.lineWidth = 1.5;
  for (let c = 0; c <= COLS; c++) {
    line(tileX(c), BY, tileX(c), BY + ROWS * TH, 'rgba(14,33,43,0.55)', 1.5);
  }
  for (let r = 0; r <= ROWS; r++) {
    line(BX, tileY(r), BX + COLS * TW, tileY(r), 'rgba(14,33,43,0.55)', 1.5);
  }
  for (let c = 0; c < COLS; c++) {
    tx('ABCDEFGHI'[c], tileCx(c), BY - 12, 15, CREAM, 800, 'center');
  }
  for (let r = 0; r < ROWS; r++) {
    tx(String(r + 1), BX - 14, tileCy(r), 15, CREAM, 800, 'center');
  }
  // Floodlines: dashed bright line at each half's first wet row.
  const wy = tileY(state.lineWest), ey = tileY(state.lineEast);
  line(BX, wy, tileX(SPLIT), wy, WATER_HI, 5, [14, 8]);
  line(tileX(SPLIT), ey, BX + COLS * TW, ey, WATER_HI, 5, [14, 8]);
  // Dry rock Mara can reach, sluice wheels west and east.
  const rock = state.rock;
  poly([[tileCx(rock.col) - 26, tileY(rock.row) + TH - 6],
    [tileCx(rock.col) - 8, tileY(rock.row) + 12],
    [tileCx(rock.col) + 14, tileY(rock.row) + 20],
    [tileCx(rock.col) + 27, tileY(rock.row) + TH - 6]], '#8a7a5c');
  ctx.strokeStyle = GOLD; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(tileCx(rock.col), tileCy(rock.row), 30, 0, Math.PI * 2);
  ctx.stroke();
  rr(tileCx(rock.col) - 42, tileY(rock.row) + TH - 24, 84, 22, 11); ctx.fillStyle = INK; ctx.fill();
  tx('ROCK dry', tileCx(rock.col), tileY(rock.row) + TH - 12, 14, GOLD, 900, 'center');
  drawSluice(state.sluiceWest, 'SLUICE');
  drawSluice(state.sluiceEast, 'EAST');
}

function drawSluice(at, label) {
  const x = tileCx(at.col), y = tileCy(at.row);
  ctx.strokeStyle = INK; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(x, y, 21, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 4 + 0.4;
    line(x - 26 * Math.cos(a), y - 26 * Math.sin(a),
      x + 26 * Math.cos(a), y + 26 * Math.sin(a), INK, 5);
  }
  disc(x, y, 7, GOLD);
  tx(label, x, at.row >= 6 ? y - 40 : y + 40, 13, at.row >= 6 ? CREAM : INK, 900, 'center');
}

// Giant distinct silhouettes standing on their tiles.
function drawSpear(u) { // Mara: teal cloak, long spear, round shield
  const x = tileCx(u.col) - 20, y = tileY(u.row) + TH - 4;
  poly([[x - 6, y], [x - 44, y], [x - 24, y - 96]], TEAL);
  rr(x - 22, y - 104, 44, 104, 12); ctx.fillStyle = '#173f3a'; ctx.fill();
  disc(x, y - 118, 16, '#e8b98a');
  poly([[x - 16, y - 126], [x + 16, y - 126], [x + 6, y - 146],
    [x - 8, y - 146]], GOLD); // helm crest
  disc(x - 30, y - 62, 24, GOLD);
  disc(x - 30, y - 62, 15, TEAL);
  line(x + 30, y + 2, x + 30, y - 150, INK, 7);
  poly([[x + 30, y - 168], [x + 20, y - 144], [x + 40, y - 144]], INK);
}
function drawBow(u) { // Tovin: hooded archer, bow arc
  const x = tileCx(u.col), y = tileY(u.row) + TH - 4;
  poly([[x - 26, y], [x + 26, y], [x + 14, y - 92], [x - 14, y - 92]],
    '#5b4a8a');
  disc(x, y - 106, 15, '#e8b98a');
  poly([[x - 18, y - 112], [x + 18, y - 112], [x, y - 142]], '#3d3163');
  ctx.strokeStyle = INK; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(x + 30, y - 74, 44, -1.25, 1.25); ctx.stroke();
  line(x + 30 + 44 * Math.cos(-1.25), y - 74 + 44 * Math.sin(-1.25),
    x + 30 + 44 * Math.cos(1.25), y - 74 + 44 * Math.sin(1.25), CREAM, 2);
  line(x + 6, y - 74, x + 66, y - 74, INK, 4);
  poly([[x + 78, y - 74], [x + 62, y - 81], [x + 62, y - 67]], RED);
}
function drawKeeper(u) { // Ilya: keeper with crank key
  const x = tileCx(u.col), y = tileY(u.row) + TH - 4;
  poly([[x - 28, y], [x + 28, y], [x + 16, y - 88], [x - 16, y - 88]],
    '#8a5a2b');
  disc(x, y - 102, 15, '#c98d5f');
  rr(x - 20, y - 122, 40, 12, 6); ctx.fillStyle = INK; ctx.fill();
  disc(x + 34, y - 66, 17, 'rgba(0,0,0,0)');
  ctx.strokeStyle = GOLD; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(x + 34, y - 66, 17, 0, Math.PI * 2); ctx.stroke();
  line(x + 34, y - 49, x + 34, y - 18, GOLD, 6);
  line(x + 34, y - 26, x + 48, y - 26, GOLD, 6);
}
function drawBrute(u) { // Drowned Brute: horned, barnacled, huge
  const x = tileCx(u.col) + 16, y = tileY(u.row) + TH - 2;
  ellipse(x, y - 56, 44, 56, '#4a5d3a');
  ellipse(x, y - 44, 36, 42, '#6b7f52');
  disc(x, y - 124, 24, '#4a5d3a');
  poly([[x - 24, y - 152], [x - 54, y - 160], [x - 14, y - 128]], CREAM);
  poly([[x + 24, y - 152], [x + 54, y - 160], [x + 14, y - 128]], CREAM);
  disc(x - 10, y - 140, 5, RED); disc(x + 10, y - 140, 5, RED);
  poly([[x - 14, y - 118], [x + 14, y - 118], [x, y - 102]], '#2e3d24');
  line(x - 48, y - 92, x - 78, y - 30, '#4a5d3a', 20);
  line(x + 48, y - 92, x + 76, y - 44, '#4a5d3a', 20);
  disc(x - 30, y - 96, 7, WATER_HI); disc(x + 22, y - 78, 6, WATER_HI);
  disc(x + 4, y - 108, 5, WATER_HI); // barnacles / dripping water
}
function drawEel(u) { // Eel Hound: serpent neck, fin, fangs
  const x = tileCx(u.col), y = tileY(u.row) + TH - 4;
  ctx.strokeStyle = '#2b6e5e'; ctx.lineWidth = 24; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 34, y);
  ctx.quadraticCurveTo(x - 40, y - 62, x - 6, y - 84);
  ctx.quadraticCurveTo(x + 24, y - 102, x + 30, y - 128);
  ctx.stroke();
  ctx.lineCap = 'butt';
  poly([[x - 38, y - 30], [x - 66, y - 66], [x - 22, y - 58]], WATER_HI);
  ellipse(x + 34, y - 132, 26, 17, '#2b6e5e');
  poly([[x + 52, y - 140], [x + 76, y - 128], [x + 52, y - 118]], '#2b6e5e');
  poly([[x + 58, y - 122], [x + 64, y - 122], [x + 61, y - 108]], '#ffffff');
  disc(x + 30, y - 138, 5, GOLD);
}
function drawHeron(u) { // Heron Archer: tall bird, beak, bow
  const x = tileCx(u.col), y = tileY(u.row) + TH + 8;
  line(x - 8, y, x - 10, y - 62, INK, 6);
  line(x + 10, y, x + 12, y - 62, INK, 6);
  ellipse(x, y - 88, 34, 30, '#7a8ba0');
  poly([[x - 30, y - 96], [x - 64, y - 70], [x - 24, y - 64]], '#54677d');
  ctx.strokeStyle = '#7a8ba0'; ctx.lineWidth = 15; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 24, y - 104);
  ctx.quadraticCurveTo(x + 42, y - 128, x + 28, y - 142);
  ctx.stroke();
  ctx.lineCap = 'butt';
  disc(x + 28, y - 146, 13, '#93a7bd');
  poly([[x + 39, y - 150], [x + 78, y - 141], [x + 39, y - 137]], GOLD);
  disc(x + 32, y - 150, 4, INK);
}
const DRAW = { spear: drawSpear, bow: drawBow, keeper: drawKeeper,
  brute: drawBrute, eel: drawEel, heron: drawHeron };

function hpChip(u) {
  const x = tileCx(u.col), y = tileY(u.row) + TH - 2;
  const label = u.name + ' ' + u.hp;
  ctx.font = '900 16px "Segoe UI", Arial, sans-serif';
  const w = ctx.measureText(label).width + 22;
  rr(x - w / 2, y - 13, w, 26, 13);
  ctx.fillStyle = u.side === 'us' ? TEAL : RED; ctx.fill();
  tx(label, x, y + 1, 16, '#ffffff', 900, 'center');
}

function drawFloodLabel(state) {
  const wy = tileY(6) + 30;
  rr(BX + 4, wy - 16, 204, 32, 16); ctx.fillStyle = WATER; ctx.fill();
  ctx.strokeStyle = WATER_HI; ctx.lineWidth = 2; ctx.stroke();
  tx('FLOODLINE  below = -9', BX + 106, wy + 1, 16, '#ffffff', 900, 'center');
}

function drawUnits(state) {
  // Back rows first so front silhouettes overlap naturally.
  const sorted = [...state.units].sort((a, b) => a.row - b.row);
  for (const u of sorted) DRAW[u.kind](u);
  for (const u of sorted) hpChip(u);
}

function drawIntents(state) {
  for (const it of state.intents) {
    const a = unit(state, it.from), b = unit(state, it.to);
    const x0 = tileCx(a.col), y0 = tileY(a.row) + 6;
    const x1 = tileCx(b.col), y1 = tileY(b.row) - 34;
    arrow(x0, y0, x1, y1, RED, 5, it.from === 'heron' ? [10, 7] : []);
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    disc(mx, my, 19, RED);
    tx(String(it.damage), mx, my + 1, 21, '#ffffff', 900, 'center');
  }
  tx('intent', tileCx(3) - 58, tileY(4) + 14, 14, RED, 900, 'left');
}

function drawTurnStrip(state) {
  const order = turnOrder(state);
  let x = 16;
  tx('TURN', x, 76, 15, CREAM, 900, 'left');
  x += 52;
  order.forEach((t, i) => {
    const w = t.id === 'flood' ? 152 : 110;
    rr(x, 56, w, 40, 10);
    ctx.fillStyle = i === 0 ? GOLD : (t.id === 'flood' ? WATER : '#1d3a47');
    ctx.fill();
    tx((i === 0 ? '> ' : '') + t.label, x + 10, 70, 16,
      i === 0 ? INK : '#ffffff', 900, 'left');
    tx(t.note, x + 10, 88, 13, i === 0 ? INK : PAPER, 700, 'left');
    x += w + 8;
    if (i < order.length - 1) tx('>', x - 7, 76, 16, CREAM, 900, 'center');
  });
}

function drawActionBar() {
  const labels = ['MOVE 3', 'SPEAR rng 2 - 11', 'OPEN SLUICE',
    'END TURN = Mara dies'];
  let x = BX;
  labels.forEach((s, i) => {
    const w = [118, 152, 132, 188][i];
    rr(x, 548, w, 42, 10);
    ctx.fillStyle = i === 3 ? RED : '#1d3a47'; ctx.fill();
    tx(s, x + w / 2, 570, 16, '#ffffff', 900, 'center');
    x += w + 8;
  });
}

function drawPanel(state) {
  const opts = pricedOptions(state);
  const x = 668, w = 340;
  rr(x, 108, w, 482, 14); ctx.fillStyle = PAPER; ctx.fill();
  tx('BATTLE 17/46 - ROUND 4', x + 20, 132, 15, WATER, 900, 'left');
  tx('End turn and Mara', x + 20, 164, 30, INK, 900, 'left');
  tx('drowns: 17 - 12 - 9', x + 20, 198, 30, INK, 900, 'left');
  rr(x + 20, 222, w - 40, 74, 12); ctx.fillStyle = RED; ctx.fill();
  tx('MARA 17 -> DEAD', x + w / 2, 260, 32, '#ffffff', 900, 'center');
  const lines = [
    ['1  END TURN', 'Brute 12 + flood 9. Mara dies.', 'Eel floods 18 -> 9.'],
    ['2  MOVE TO THE ROCK', 'Mara safe at 17, spear lost.', 'Brute retargets Tovin 14 -> 2.'],
    ['3  OPEN WEST SLUICE', 'Mara dry at 5. Water rises east:', 'Tovin 14 -> 5, Eel saved at 18.'],
  ];
  lines.forEach((L, i) => {
    const y = 330 + i * 74;
    rr(x + 20, y - 26, w - 40, 64, 10);
    ctx.fillStyle = i === 2 ? '#dcead9' : '#f6ecd4'; ctx.fill();
    ctx.strokeStyle = i === 2 ? TEAL : '#b8a67e'; ctx.lineWidth = 2;
    ctx.stroke();
    tx(L[0], x + 34, y - 8, 19, INK, 900, 'left');
    tx(L[1], x + 34, y + 14, 16, '#3a3428', 700, 'left');
    tx(L[2], x + 34, y + 32, 16, '#3a3428', 700, 'left');
  });
  tx(SCALE.battles + ' battles - ' + SCALE.classes + ' classes - ' +
    SCALE.skills + ' skills', x + w / 2, 556, 16, INK, 800, 'center');
  tx(SCALE.combos + ' sluice combos - ' + SCALE.bosses + ' bosses - ' +
    SCALE.relics + ' relics', x + w / 2, 578, 16, INK, 800, 'center');
  return opts;
}

function drawCover(state) {
  ctx.fillStyle = INK; ctx.fillRect(0, 0, 1024, 640);
  tx('FLOODLINE', 16, 28, 34, CREAM, 900, 'left');
  tx('Water is conserved: drop the line here, it rises there.',
    244, 28, 20, WATER_HI, 800, 'left');
  drawTurnStrip(state);
  drawBoard(state);
  drawUnits(state);
  drawFloodLabel(state);
  drawIntents(state);
  drawActionBar();
  drawPanel(state);
  tx('blue = Mara move 3    red = spear range 2',
    BX, 616, 16, CREAM, 800, 'left');
}

function drawResolved() {
  const state = coverState();
  state.lineWest = 6; state.lineEast = 5;
  unit(state, 'mara').hp = 5;
  unit(state, 'tovin').hp = 5;
  unit(state, 'ilya').hp = 13;
  ctx.fillStyle = INK; ctx.fillRect(0, 0, 1024, 640);
  tx('FLOODLINE', 16, 28, 34, CREAM, 900, 'left');
  tx('Sluice open: west dry, east drowned. Nobody died.',
    244, 28, 20, WATER_HI, 800, 'left');
  drawTurnStrip(state);
  drawBoard(state, { noOverlay: true });
  drawUnits(state);
  drawFloodLabel(state);
  drawActionBar();
  const x = 668, w = 340;
  rr(x, 108, w, 482, 14); ctx.fillStyle = PAPER; ctx.fill();
  tx('OPTION 3 RESOLVED', x + 20, 140, 17, WATER, 900, 'left');
  tx('Mara lives at 5', x + 20, 180, 32, INK, 900, 'left');
  rr(x + 20, 206, w - 40, 70, 12); ctx.fillStyle = TEAL; ctx.fill();
  tx('17 - 12 - 0 = 5', x + w / 2, 242, 36, '#ffffff', 900, 'center');
  const rows = ['West line 5 -> 6: Mara and Eel dry',
    'East line 6 -> 5: Tovin 14 -> 5',
    'Heron intent lands: Ilya 20 -> 13',
    'Brute 84 still stands. Round 5:',
    'the flood ticks again. Move first.'];
  rows.forEach((s, i) => tx(s, x + 20, 318 + i * 40, 18, INK, 700, 'left'));
  tx(SCALE.battles + ' battles - ' + SCALE.classes + ' classes - ' +
    SCALE.skills + ' skills', x + w / 2, 556, 16, INK, 800, 'center');
}

function drawCodex() {
  ctx.fillStyle = INK; ctx.fillRect(0, 0, 1024, 640);
  tx('FLOODLINE CODEX', 32, 44, 36, CREAM, 900, 'left');
  tx(SCALE.classes + ' classes - ' + SCALE.skills + ' skills - ' +
    SCALE.combos + ' sluice combos', 32, 82, 20, WATER_HI, 800, 'left');
  CLASSES.forEach((c, i) => {
    const x = 32 + (i % 4) * 248, y = 128 + Math.floor(i / 4) * 62;
    rr(x, y, 232, 50, 10); ctx.fillStyle = '#1d3a47'; ctx.fill();
    tx(c, x + 16, y + 26, 19, CREAM, 800, 'left');
  });
  tx('One law everywhere: water is conserved. Every sluice,',
    32, 472, 22, CREAM, 800, 'left');
  tx('skill and boss moves the line - and the line moves back.',
    32, 504, 22, CREAM, 800, 'left');
  tx(SCALE.bosses + ' bosses - ' + SCALE.relics + ' relics - ' +
    SCALE.foes + ' foes - ' + SCALE.terrains + ' terrains',
    32, 560, 20, GOLD, 900, 'left');
}

function drawLedger() {
  ctx.fillStyle = INK; ctx.fillRect(0, 0, 1024, 640);
  tx('CAMPAIGN LEDGER', 32, 44, 36, CREAM, 900, 'left');
  tx(SCALE.battles + ' battles, one river, rising water',
    32, 82, 20, WATER_HI, 800, 'left');
  BATTLES.forEach((b, i) => {
    const x = 32 + (i % 3) * 330, y = 122 + Math.floor(i / 3) * 31;
    const here = i === 16;
    tx((i + 1) + '. ' + b, x, y, 17, here ? GOLD : CREAM,
      here ? 900 : 600, 'left');
  });
  tx('Battle 17 is the cover: the west sluice decision.',
    32, 606, 19, GOLD, 900, 'left');
}

function draw(mode) {
  if (mode === 'resolved') drawResolved();
  else if (mode === 'codex') drawCodex();
  else if (mode === 'ledger') drawLedger();
  else drawCover(coverState());
}
