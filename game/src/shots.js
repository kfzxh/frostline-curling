/* ---------------- Screenshot presets ----------------
 * Open the game with ?shot=cover|aim|takeout|endover to load a
 * representative mid-match position (the same idea as the kit
 * starter's shots.json). Every preset is built from the game's own
 * state and rendered by the game's own draw() — nothing is drawn
 * that normal play could not produce. Without the parameter the
 * game starts a fresh match as usual. */

function shotStone(team, x, y, angle) {
  const s = {
    x, y, vx: 0, vy: 0, spin: 0, angle: angle || 0,
    team, delivered: true, touched: true
  };
  G.stones.push(s);
  return s;
}

/* lay a swept brush trail along a gentle curve, as sweeping leaves it */
function shotTrail(x0, y0, x1, y1, bend, team) {
  const steps = 90;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = x0 + (x1 - x0) * t;
    const y = y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * bend;
    for (const off of [-16, 0, 16]) {
      G.trails.push({ x, y: y + off, team, life: 0.35 + 0.65 * t });
    }
  }
}

function shotScene(end, scoreYou, scoreCpu, hammer, thrownYou, thrownCpu) {
  G.stones = [];
  G.trails = [];
  G.particles = [];
  G.end = end;
  G.scores = { you: scoreYou, cpu: scoreCpu };
  G.hammer = hammer;
  G.thrown = { you: thrownYou, cpu: thrownCpu };
  G.message = '';
  G.messageT = 0;
  hideOverlay();
}

function applyShotPreset() {
  const name = new URLSearchParams(location.search).get('shot');
  if (!name) return;

  if (name === 'cover') {
    // End 3, tight score, your draw sliding in with the broom down:
    // stones from both teams in the house, a guard, a long brush trail.
    shotScene(3, 4, 3, 'cpu', 3, 3);
    shotStone('cpu', HOUSE.x - 8, HOUSE.y - 30, 0.7);      // CPU shot stone
    shotStone('you', HOUSE.x + 34, HOUSE.y + 38, 2.1);     // your counter
    shotStone('cpu', HOUSE.x - 62, HOUSE.y + 52, 1.2);
    shotStone('you', HOUSE.x - 148, HOUSE.y - 12, 0.3);    // your guard
    shotStone('cpu', HOUSE.x + 78, HOUSE.y - 66, 2.8);
    shotTrail(300, CENTER_Y + 44, 560, CENTER_Y + 6, -26, 'you');
    const s = shotStone('you', 592, CENTER_Y + 2, 1.1);
    s.vx = 215; s.vy = -14; s.spin = 1;
    G.active = s;
    G.turn = 'you';
    G.phase = 'sliding';
    G.sweeping = true;
  } else if (name === 'aim') {
    // End 2, lining up a curling draw: dotted path preview bending
    // around the guard toward the button.
    shotScene(2, 2, 1, 'you', 2, 2);
    shotStone('cpu', HOUSE.x - 4, HOUSE.y + 26, 1.9);
    shotStone('you', HOUSE.x + 44, HOUSE.y - 34, 0.4);
    shotStone('cpu', HOUSE.x - 150, HOUSE.y + 30, 2.4);    // CPU guard
    shotTrail(320, CENTER_Y - 30, 640, CENTER_Y - 58, 18, 'cpu');
    const s = shotStone('you', START.x, START.y, 0.9);
    s.delivered = false;
    G.active = s;
    G.turn = 'you';
    G.phase = 'aim';
    G.aimAngle = -0.06;
    G.aimPower = 0.34;
    setCurl(1);
  } else if (name === 'takeout') {
    // End 4, last stones: your takeout stone a breath from the CPU
    // shot stone, broom down, trail behind it.
    shotScene(4, 5, 5, 'you', 4, 4);
    shotStone('cpu', HOUSE.x - 12, HOUSE.y - 6, 1.4);      // CPU shot stone
    shotStone('you', HOUSE.x + 40, HOUSE.y + 30, 2.6);
    shotStone('cpu', HOUSE.x - 70, HOUSE.y + 58, 0.2);
    shotStone('you', HOUSE.x - 120, HOUSE.y - 74, 1.7);
    shotTrail(430, CENTER_Y + 30, 716, CENTER_Y - 2, -14, 'you');
    const s = shotStone('you', 706, CENTER_Y - 4, 2.2);
    s.vx = 300; s.vy = -6; s.spin = -1;
    G.active = s;
    G.turn = 'you';
    G.phase = 'sliding';
    G.sweeping = true;
    flash('Takeout weight — sweep!');
  } else if (name === 'endover') {
    // End 3 just scored: two red stones counting, result card up.
    shotScene(3, 6, 3, 'cpu', 4, 4);
    shotStone('you', HOUSE.x - 6, HOUSE.y - 14, 0.8);
    shotStone('you', HOUSE.x + 30, HOUSE.y + 26, 2.3);
    shotStone('cpu', HOUSE.x - 58, HOUSE.y + 44, 1.5);
    shotStone('cpu', HOUSE.x + 84, HOUSE.y - 52, 2.9);
    shotStone('you', HOUSE.x - 140, HOUSE.y + 8, 0.1);
    shotTrail(340, CENTER_Y - 40, 660, CENTER_Y - 16, 20, 'you');
    G.active = null;
    G.turn = 'cpu';
    G.phase = 'endOver';
    showOverlay('End 3 Complete',
      'You score 2 points.<br><b>You 6 — 3 CPU</b><br>' +
      'CPU has the hammer 🔨 in End 4.',
      'Start End 4', () => { G.end++; hideOverlay(); startEnd(); });
  } else {
    return;
  }
  syncHud();
}
