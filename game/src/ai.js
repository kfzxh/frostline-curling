/* ---------------- 5. AI opponent ---------------- */
function gauss() { return (Math.random() + Math.random() + Math.random()) / 1.5 - 1; }

function aiThrow() {
  const diff = DIFFICULTY[$('difficulty').value] || DIFFICULTY.normal;
  const ranked = G.stones
    .filter(s => s.delivered)
    .map(s => ({ s, d: Math.hypot(s.x - HOUSE.x, s.y - HOUSE.y) }))
    .sort((a, b) => a.d - b.d);
  let tx = HOUSE.x, ty = HOUSE.y, speedFactor = 1.0;
  const best = ranked[0];
  if (best && best.s.team === 'you' && best.d <= HOUSE.r) {
    // takeout: hit the shot stone firmly enough to roll it out
    tx = best.s.x; ty = best.s.y; speedFactor = 1.32;
  } else if (best && best.s.team === 'cpu' && best.d < 46) {
    // already shot: guard in front of the house
    tx = HOUSE.x - HOUSE.r - 58; ty = HOUSE.y + gauss() * 26; speedFactor = 1.0;
  } else {
    // draw to the button, slight offset so stones don't stack dead-center
    tx = HOUSE.x + gauss() * 22; ty = HOUSE.y + gauss() * 22;
  }
  const dist = Math.hypot(tx - START.x, ty - START.y);
  let speed = Math.sqrt(2 * FRICTION * dist) * speedFactor;
  speed *= 1 + gauss() * diff.speedErr;
  let angle = Math.atan2(ty - START.y, tx - START.x);
  angle += gauss() * diff.angleErr * Math.PI / 180;
  const curl = Math.random() < 0.5 ? -1 : 1;
  const power = Math.max(0.05, Math.min(1, (speed - 120) / (MAX_SPEED - 120)));
  throwStone(angle, power, curl);
  // CPU sweeps its own stone sometimes on higher difficulties
  G.cpuSweep = Math.random() < ($('difficulty').value === 'hard' ? 0.75 : 0.4);
}

