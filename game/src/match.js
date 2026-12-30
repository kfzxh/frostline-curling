/* ---------------- 2. Match flow ---------------- */
function other(team) { return team === 'you' ? 'cpu' : 'you'; }
function teamName(team) { return team === 'you' ? 'You' : 'CPU'; }

function newMatch() {
  G.scores = { you: 0, cpu: 0 };
  G.end = 1;
  G.hammer = 'you';
  startEnd();
  hideOverlay();
}

function startEnd() {
  G.stones = [];
  G.trails = [];
  G.particles = [];
  G.thrown = { you: 0, cpu: 0 };
  G.turn = other(G.hammer);          // non-hammer team throws first
  placeStone();
  syncHud();
}

function placeStone() {
  const stone = {
    x: START.x, y: START.y, vx: 0, vy: 0, spin: 0,
    angle: Math.random() * Math.PI * 2, team: G.turn, delivered: false
  };
  G.stones.push(stone);
  G.active = stone;
  G.aimAngle = Math.atan2(HOUSE.y - START.y, HOUSE.x - START.x);
  G.aimPower = 0.47;
  G.sweeping = false;
  if (G.turn === 'cpu') { G.phase = 'aiWait'; G.aiTimer = 1.0; }
  else G.phase = 'aim';
  syncHud();
}

function throwStone(angle, power, curl) {
  const s = G.active;
  const speed = 120 + power * (MAX_SPEED - 120);
  s.vx = Math.cos(angle) * speed;
  s.vy = Math.sin(angle) * speed;
  s.spin = curl;
  s.delivered = true;
  G.thrown[s.team]++;
  G.phase = 'sliding';
  syncHud();
}

/* called when every stone has come to rest */
function resolveDelivery() {
  // hog-line rule: a delivered stone stopping short of the far hog line is removed
  const s = G.active;
  if (s && s.delivered && s.x < HOG_FAR && !s.touched) {
    removeStone(s);
    flash('Hog line violation — stone removed');
  }
  G.active = null;
  G.sweeping = false;
  if (G.thrown.you >= STONES_PER_END && G.thrown.cpu >= STONES_PER_END) return scoreEnd();
  G.turn = other(G.turn);
  placeStone();
}

function removeStone(s) {
  const i = G.stones.indexOf(s);
  if (i >= 0) G.stones.splice(i, 1);
}

/* closest-stone scoring: only one team scores, one point per stone
   closer to the button than the opponent's best stone */
function scoreEnd() {
  const inHouse = G.stones
    .map(s => ({ s, d: Math.hypot(s.x - HOUSE.x, s.y - HOUSE.y) }))
    .filter(o => o.d <= HOUSE.r + STONE_R * 0.4)
    .sort((a, b) => a.d - b.d);
  let scorer = null, points = 0;
  if (inHouse.length) {
    scorer = inHouse[0].s.team;
    for (const o of inHouse) {
      if (o.s.team !== scorer) break;
      points++;
    }
    G.scores[scorer] += points;
    G.hammer = other(scorer);        // scoring team gives up the hammer
  } // blank end: hammer stays where it is
  G.phase = 'endOver';
  syncHud();

  const last = G.end >= TOTAL_ENDS;
  const title = last ? 'Match Over' : 'End ' + G.end + ' Complete';
  const detail = scorer
    ? teamName(scorer) + (scorer === 'you' ? ' score ' : ' scores ') + points +
      (points === 1 ? ' point' : ' points') + '.'
    : 'Blank end — no stones in the house.';
  const scoreLine = 'You ' + G.scores.you + ' — ' + G.scores.cpu + ' CPU';
  if (last) {
    G.phase = 'matchOver';
    const winner = G.scores.you === G.scores.cpu ? 'It\'s a draw!'
      : (G.scores.you > G.scores.cpu ? '🏆 You win the match!' : 'CPU wins the match.');
    showOverlay(title, detail + '<br><b>' + scoreLine + '</b><br>' + winner, 'Play Again', newMatch);
  } else {
    showOverlay(title,
      detail + '<br><b>' + scoreLine + '</b><br>' +
      teamName(G.hammer) + (G.hammer === 'you' ? ' have' : ' has') + ' the hammer 🔨 in End ' + (G.end + 1) + '.',
      'Start End ' + (G.end + 1),
      () => { G.end++; hideOverlay(); startEnd(); });
  }
}

function flash(msg) { G.message = msg; G.messageT = 2.6; }

