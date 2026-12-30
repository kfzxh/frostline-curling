/* ---------------- 6. Rendering ---------------- */
function draw() {
  ctx.clearRect(0, 0, W, H);
  drawBackdrop();
  drawSheet();
  drawTrails();
  if (G.phase === 'aim' && G.turn === 'you') drawAimGuide();
  // stones sorted so lower ones overlap naturally
  [...G.stones].sort((a, b) => a.y - b.y).forEach(drawStone);
  drawParticles();
  if (G.sweeping && G.active) drawBroom(G.active);
  drawHud();
  if (G.messageT > 0) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, G.messageT);
    ctx.font = '700 24px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(10,40,60,.82)';
    const w = ctx.measureText(G.message).width + 44;
    roundRect(W / 2 - w / 2, SHEET.y + 16, w, 42, 21); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillText(G.message, W / 2, SHEET.y + 44);
    ctx.restore();
  }
}

function roundRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawBackdrop() {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#123a54'); g.addColorStop(1, '#0a2233');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // boards around the sheet
  ctx.fillStyle = '#1d5a86';
  roundRect(SHEET.x - 14, SHEET.y - 14, SHEET.w + 28, SHEET.h + 28, 18); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.14)';
  roundRect(SHEET.x - 14, SHEET.y - 14, SHEET.w + 28, 7, 4); ctx.fill();
}

function drawSheet() {
  const g = ctx.createLinearGradient(SHEET.x, SHEET.y, SHEET.x + SHEET.w, SHEET.y + SHEET.h);
  g.addColorStop(0, '#eef7fc'); g.addColorStop(0.5, '#d9edf7'); g.addColorStop(1, '#cfe8f4');
  ctx.fillStyle = g;
  ctx.fillRect(SHEET.x, SHEET.y, SHEET.w, SHEET.h);
  // pebble texture
  for (const p of pebbles) {
    ctx.fillStyle = 'rgba(120,170,205,' + p.a + ')';
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  // faint skate sheen bands
  ctx.fillStyle = 'rgba(255,255,255,.20)';
  for (let i = 0; i < 5; i++) ctx.fillRect(SHEET.x, SHEET.y + 34 + i * 82, SHEET.w, 20);

  // house rings: blue, white, red, button
  const rings = [[HOUSE.r, '#2b6cb0'], [HOUSE.r * 0.66, '#ffffff'], [HOUSE.r * 0.36, '#d93a3a'], [13, '#ffffff']];
  for (const [r, col] of rings) {
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(HOUSE.x, HOUSE.y, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(20,60,90,.35)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(HOUSE.x, HOUSE.y, HOUSE.r, 0, Math.PI * 2); ctx.stroke();

  // lines: center, tee, hog lines, back line
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(43,108,176,.55)';
  line(SHEET.x, CENTER_Y, SHEET.x + SHEET.w, CENTER_Y);                    // center line
  line(HOUSE.x, SHEET.y, HOUSE.x, SHEET.y + SHEET.h);                      // tee line
  ctx.strokeStyle = 'rgba(217,58,58,.75)'; ctx.lineWidth = 5;
  line(HOG_FAR, SHEET.y, HOG_FAR, SHEET.y + SHEET.h);                      // far hog line
  line(262, SHEET.y, 262, SHEET.y + SHEET.h);                              // near hog line
  ctx.strokeStyle = 'rgba(20,60,90,.6)'; ctx.lineWidth = 3;
  line(BACK_LINE, SHEET.y, BACK_LINE, SHEET.y + SHEET.h);                  // back line
  // hack marks at delivery end
  ctx.fillStyle = 'rgba(20,60,90,.55)';
  ctx.fillRect(START.x - 26, CENTER_Y - 30, 7, 24);
  ctx.fillRect(START.x - 26, CENTER_Y + 6, 7, 24);
  // labels
  ctx.font = '600 13px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = 'rgba(20,60,90,.65)'; ctx.textAlign = 'center';
  ctx.fillText('HOG LINE', HOG_FAR, SHEET.y + SHEET.h - 10);
  ctx.fillText('HOUSE', HOUSE.x, HOUSE.y - HOUSE.r - 10);
}

function line(x1, y1, x2, y2) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }

/* brush trail: glossy swept path that stays visible on the ice */
function drawTrails() {
  for (const t of G.trails) {
    ctx.fillStyle = 'rgba(255,255,255,' + (0.16 + 0.5 * t.life) + ')';
    ctx.beginPath();
    ctx.ellipse(t.x, t.y, 13, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawAimGuide() {
  // simulate the delivery path (friction + curl, no collisions)
  let x = START.x, y = START.y;
  const speed0 = 120 + G.aimPower * (MAX_SPEED - 120);
  let vx = Math.cos(G.aimAngle) * speed0, vy = Math.sin(G.aimAngle) * speed0;
  ctx.save();
  for (let i = 0; i < 260; i++) {
    const sp = Math.hypot(vx, vy);
    if (sp < 4) break;
    const h = 1 / 60;
    if (G.curl !== 0) {
      const ca = G.curl * 26 * (140 / (140 + sp));
      vx += (-vy / sp) * ca * h; vy += (vx / sp) * ca * h;
    }
    const ns = Math.max(0, sp - FRICTION * h);
    vx *= ns / sp; vy *= ns / sp;
    x += vx * h; y += vy * h;
    if (i % 7 === 0) {
      ctx.fillStyle = 'rgba(27,108,168,' + (0.75 - i / 380) + ')';
      ctx.beginPath(); ctx.arc(x, y, 4.2, 0, Math.PI * 2); ctx.fill();
    }
    if (x > SHEET.x + SHEET.w || y < SHEET.y || y > SHEET.y + SHEET.h) break;
  }
  // predicted resting spot
  ctx.strokeStyle = 'rgba(27,108,168,.9)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(x, y, STONE_R * 0.8, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

function drawStone(s) {
  const moving = Math.hypot(s.vx, s.vy) > 4;
  // shadow
  ctx.fillStyle = 'rgba(15,45,70,.30)';
  ctx.beginPath(); ctx.ellipse(s.x + 4, s.y + 7, STONE_R, STONE_R * 0.82, 0, 0, Math.PI * 2); ctx.fill();
  // granite body
  const g = ctx.createRadialGradient(s.x - 7, s.y - 8, 3, s.x, s.y, STONE_R + 2);
  g.addColorStop(0, '#f4f7f9'); g.addColorStop(0.65, '#b9c6cf'); g.addColorStop(1, '#7e939f');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(s.x, s.y, STONE_R, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(40,70,90,.55)'; ctx.lineWidth = 1.5; ctx.stroke();
  // running band
  ctx.strokeStyle = 'rgba(70,95,110,.65)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(s.x, s.y, STONE_R - 3.5, 0, Math.PI * 2); ctx.stroke();
  // colored top + rotating handle
  const col = s.team === 'you' ? '#d93a3a' : '#f2b705';
  const dark = s.team === 'you' ? '#a32323' : '#c28f04';
  ctx.fillStyle = col;
  ctx.beginPath(); ctx.arc(s.x, s.y, STONE_R * 0.58, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.translate(s.x, s.y); ctx.rotate(s.angle);
  ctx.fillStyle = dark;
  roundRect(-STONE_R * 0.5, -3.4, STONE_R, 6.8, 3.4); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.55)';
  roundRect(-STONE_R * 0.5, -3.4, STONE_R, 2.4, 1.2); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(s.x, s.y, 3.2, 0, Math.PI * 2); ctx.fill();
  // highlight the stone currently being delivered
  if (s === G.active && !moving && G.phase !== 'endOver') {
    ctx.strokeStyle = 'rgba(255,210,62,' + (0.65 + 0.35 * Math.sin(G.time * 5)) + ')';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(s.x, s.y, STONE_R + 6, 0, Math.PI * 2); ctx.stroke();
  }
}

function drawBroom(s) {
  const sp = Math.hypot(s.vx, s.vy);
  if (sp < 10) return;
  const ux = s.vx / sp, uy = s.vy / sp;
  const wiggle = Math.sin(G.time * 34) * 13;
  const bx = s.x + ux * (STONE_R + 16) - uy * wiggle;
  const by = s.y + uy * (STONE_R + 16) + ux * wiggle;
  ctx.save();
  ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  line(bx, by, bx + ux * 10 - uy * 46, by + uy * 10 + ux * 46);   // handle
  ctx.strokeStyle = '#ffd23e'; ctx.lineWidth = 9;
  line(bx - uy * 17, by + ux * 17, bx + uy * 17, by - ux * 17);   // brush head
  ctx.restore();
}

function drawParticles() {
  ctx.fillStyle = 'rgba(255,255,255,.9)';
  for (const p of G.particles) {
    ctx.globalAlpha = Math.max(0, p.life * 1.8);
    ctx.beginPath(); ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/* in-canvas HUD: end, score and hammer are always visible in-frame */
function drawHud() {
  ctx.save();
  ctx.fillStyle = 'rgba(8,30,46,.88)';
  roundRect(18, 14, W - 36, 86, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 1; ctx.stroke();

  ctx.textBaseline = 'middle';
  // left: YOU
  hudTeam(52, 'YOU', '#ff6b5e', G.scores.you, G.hammer === 'you', 'you', 'left');
  // right: CPU
  hudTeam(W - 52, 'CPU', '#ffd23e', G.scores.cpu, G.hammer === 'cpu', 'cpu', 'right');
  // center: end + turn
  ctx.textAlign = 'center';
  ctx.fillStyle = '#9fd0ec';
  ctx.font = '800 25px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('END ' + G.end + ' / ' + TOTAL_ENDS, W / 2, 40);
  ctx.font = '600 16px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = '#eef7fc';
  const turnTxt = G.phase === 'matchOver' ? 'Match over'
    : G.phase === 'endOver' ? 'End complete'
    : G.phase === 'sliding' ? (G.active && G.active.team === 'you' ? 'Your stone sliding — sweep!' : 'CPU stone sliding…')
    : (G.turn === 'you' ? 'Your turn to throw' : 'CPU is thinking…');
  ctx.fillText(turnTxt, W / 2, 72);
  ctx.restore();
}

function hudTeam(x, label, col, score, hasHammer, team, align) {
  const dir = align === 'left' ? 1 : -1;
  ctx.textAlign = align;
  ctx.fillStyle = col;
  ctx.font = '800 21px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(label, x, 36);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 34px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(String(score), x + dir * 74, 38);
  if (hasHammer) {
    ctx.font = '19px "Segoe UI", system-ui, sans-serif';
    ctx.fillText('🔨 HAMMER', x, 72);
  }
  // stones remaining this end
  const left = STONES_PER_END - G.thrown[team];
  for (let i = 0; i < STONES_PER_END; i++) {
    const cx = x + dir * (128 + i * 24);
    ctx.beginPath(); ctx.arc(cx, 38, 8.5, 0, Math.PI * 2);
    if (i < left) { ctx.fillStyle = col; ctx.fill(); }
    else { ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 1.6; ctx.stroke(); }
  }
}

