/*
 * FROSTLINE — Curling Duel
 * An original, fully offline top-down curling game. No network requests,
 * no external assets: all art is drawn on canvas at runtime.
 *
 * Source layout (classic scripts, loaded in order by index.html):
 *   src/state.js    constants, match state, ice texture
 *   src/match.js    ends, hammer, deliveries, scoring
 *   src/input.js    mouse, touch and keyboard controls
 *   src/physics.js  friction, curl, collisions, sweeping trail
 *   src/ai.js       CPU opponent (draw / guard / takeout)
 *   src/render.js   sheet, house, stones, brush trail, HUD
 *   src/hud.js      DOM scoreboard and overlay sync
 *   src/shots.js    ?shot= screenshot presets
 *   src/main.js     game loop and match start
 */
'use strict';

/* ---------------- 1. Constants & state ---------------- */
const W = 1000, H = 620;                       // logical canvas size
const SHEET = { x: 36, y: 128, w: 928, h: 404 }; // ice sheet rectangle
const CENTER_Y = SHEET.y + SHEET.h / 2;        // 330
const HOUSE = { x: 812, y: CENTER_Y, r: 112 }; // the house (target rings)
const HOG_FAR = 668;                           // far hog line: stone must cross it
const BACK_LINE = 940;                         // stone fully past it is out
const START = { x: 116, y: CENTER_Y };         // delivery position
const STONE_R = 19;
const STONES_PER_END = 4;                      // stones per team per end
const TOTAL_ENDS = 4;
const FRICTION = 62;                           // px/s^2 deceleration on ice
const SWEEP_FRICTION = 30;                     // sweeping melts a slick path
const MAX_SPEED = 640;                         // px/s at full power
const RESTITUTION = 0.92;                      // stone-on-stone bounciness

const DIFFICULTY = {
  easy:   { angleErr: 3.4, speedErr: 0.11, label: 'Easy' },
  normal: { angleErr: 1.7, speedErr: 0.065, label: 'Normal' },
  hard:   { angleErr: 0.75, speedErr: 0.032, label: 'Hard' }
};

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const $ = id => document.getElementById(id);

const G = {
  stones: [],            // stones in play this end
  trails: [],            // brush-trail marks left by sweeping
  particles: [],         // ice spray while sweeping
  scores: { you: 0, cpu: 0 },
  end: 1,
  hammer: 'you',         // team throwing the last stone of the end
  turn: 'you',           // whose delivery is next
  thrown: { you: 0, cpu: 0 },
  phase: 'aim',          // aim | sliding | aiWait | endOver | matchOver
  active: null,          // stone currently being delivered / sliding
  aimAngle: 0, aimPower: 0.47, curl: 0,   // curl: -1 left, 0 straight, +1 right
  dragging: false, sweeping: false,
  aiTimer: 0, message: '', messageT: 0, time: 0
};

/* deterministic ice pebble texture (seeded, generated once) */
const pebbles = [];
(function makePebbles() {
  let seed = 1234567;
  const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  for (let i = 0; i < 900; i++) {
    pebbles.push({ x: SHEET.x + rnd() * SHEET.w, y: SHEET.y + rnd() * SHEET.h, r: 0.8 + rnd() * 1.9, a: 0.05 + rnd() * 0.13 });
  }
})();

