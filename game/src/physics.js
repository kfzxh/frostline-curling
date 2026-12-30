/* ---------------- 4. Physics ---------------- */
function stepPhysics(dt) {
  const sub = 4, h = dt / sub;
  for (let k = 0; k < sub; k++) {
    for (const s of G.stones) {
      const speed = Math.hypot(s.vx, s.vy);
      if (speed <= 0) continue;
      const swept = G.sweeping && s === G.active;
      const decel = swept ? SWEEP_FRICTION : FRICTION;
      // curl: lateral acceleration, stronger as the stone slows down
      if (s.spin !== 0) {
        const curlAcc = s.spin * 26 * (140 / (140 + speed)) * (swept ? 0.45 : 1);
        s.vx += (-s.vy / speed) * curlAcc * h;
        s.vy += (s.vx / speed) * curlAcc * h;
      }
      const ns = Math.max(0, speed - decel * h);
      if (ns === 0) { s.vx = 0; s.vy = 0; }
      else { s.vx *= ns / speed; s.vy *= ns / speed; }
      s.x += s.vx * h;
      s.y += s.vy * h;
      s.angle += s.spin * h * 2.2 + speed * h * 0.002;
    }
    collide();
    cullOutOfPlay();
  }
  // brush trail + ice spray while sweeping the moving stone
  const a = G.active;
  if (G.sweeping && a && Math.hypot(a.vx, a.vy) > 25) {
    const sp = Math.hypot(a.vx, a.vy), ux = a.vx / sp, uy = a.vy / sp;
    for (const off of [-16, 0, 16]) {
      G.trails.push({
        x: a.x + ux * (STONE_R + 12) - uy * off,
        y: a.y + uy * (STONE_R + 12) + ux * off,
        team: a.team, life: 1
      });
    }
    for (let i = 0; i < 3; i++) {
      G.particles.push({
        x: a.x + ux * STONE_R, y: a.y + uy * STONE_R,
        vx: ux * 60 + (Math.random() - 0.5) * 90,
        vy: uy * 60 + (Math.random() - 0.5) * 90, life: 0.45
      });
    }
  }
  if (G.trails.length > 1400) G.trails.splice(0, G.trails.length - 1400);
}

function collide() {
  for (let i = 0; i < G.stones.length; i++) {
    for (let j = i + 1; j < G.stones.length; j++) {
      const a = G.stones[i], b = G.stones[j];
      const dx = b.x - a.x, dy = b.y - a.y;
      const dist = Math.hypot(dx, dy), min = STONE_R * 2;
      if (dist === 0 || dist >= min) continue;
      const nx = dx / dist, ny = dy / dist, overlap = (min - dist) / 2;
      a.x -= nx * overlap; a.y -= ny * overlap;
      b.x += nx * overlap; b.y += ny * overlap;
      // equal-mass elastic collision along the normal
      const p = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
      if (p > 0) {
        const impulse = p * (1 + RESTITUTION) / 2;
        a.vx -= impulse * nx; a.vy -= impulse * ny;
        b.vx += impulse * nx; b.vy += impulse * ny;
        a.touched = b.touched = true;
        // a little spin transfer for lively takeouts
        b.spin += (Math.random() - 0.5) * 0.6;
      }
    }
  }
}

function cullOutOfPlay() {
  for (let i = G.stones.length - 1; i >= 0; i--) {
    const s = G.stones[i];
    if (!s.delivered) continue;
    const outSide = s.y < SHEET.y - 4 || s.y > SHEET.y + SHEET.h + 4;
    const outBack = s.x - STONE_R > BACK_LINE;
    if (outSide || outBack) {
      if (s === G.active) flash('Stone out of play');
      G.stones.splice(i, 1);
    }
  }
}

function allStopped() {
  return G.stones.every(s => Math.hypot(s.vx, s.vy) < 3);
}

