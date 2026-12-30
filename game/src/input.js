/* ---------------- 3. Input ---------------- */
function canvasPos(evt) {
  const r = canvas.getBoundingClientRect();
  return { x: (evt.clientX - r.left) * W / r.width, y: (evt.clientY - r.top) * H / r.height };
}

canvas.addEventListener('pointerdown', evt => {
  evt.preventDefault();
  canvas.setPointerCapture(evt.pointerId);
  if (G.phase === 'aim' && G.turn === 'you') {
    G.dragging = true;
    updateAim(canvasPos(evt));
  } else if (G.phase === 'sliding') {
    G.sweeping = true;               // hold on the ice to sweep
  }
});
canvas.addEventListener('pointermove', evt => {
  if (G.dragging) updateAim(canvasPos(evt));
});
function endPointer(evt) {
  if (G.dragging) {
    G.dragging = false;
    if (G.phase === 'aim' && G.turn === 'you' && G.aimPower > 0.06) {
      throwStone(G.aimAngle, G.aimPower, G.curl);
    }
  }
  G.sweeping = false;
}
canvas.addEventListener('pointerup', endPointer);
canvas.addEventListener('pointercancel', endPointer);

function updateAim(p) {
  const dx = p.x - START.x, dy = p.y - START.y;
  G.aimAngle = Math.atan2(dy, dx);
  G.aimPower = Math.max(0, Math.min(1, Math.hypot(dx, dy) / 520));
  syncPower();
}

const keys = {};
window.addEventListener('keydown', evt => {
  if (evt.repeat && evt.code !== 'Space') { keys[evt.code] = true; return; }
  keys[evt.code] = true;
  if (evt.code === 'Space') {
    evt.preventDefault();
    if (G.phase === 'aim' && G.turn === 'you') throwStone(G.aimAngle, G.aimPower, G.curl);
    else if (G.phase === 'sliding') G.sweeping = true;
  }
  if (evt.code === 'KeyA') setCurl(-1);
  if (evt.code === 'KeyD') setCurl(1);
  if (evt.code === 'KeyS' && G.phase === 'sliding') G.sweeping = true;
  if (evt.code === 'KeyR') newMatch();
});
window.addEventListener('keyup', evt => {
  keys[evt.code] = false;
  if (evt.code === 'Space' || evt.code === 'KeyS') G.sweeping = false;
});

/* held arrow keys fine-tune aim/power every frame */
function pollKeys(dt) {
  if (G.phase !== 'aim' || G.turn !== 'you') return;
  const aimStep = 0.16 * dt, powStep = 0.35 * dt;
  if (keys.ArrowLeft) G.aimAngle -= aimStep;
  if (keys.ArrowRight) G.aimAngle += aimStep;
  if (keys.ArrowUp) G.aimPower = Math.min(1, G.aimPower + powStep);
  if (keys.ArrowDown) G.aimPower = Math.max(0, G.aimPower - powStep);
  if (keys.ArrowLeft || keys.ArrowRight || keys.ArrowUp || keys.ArrowDown) syncPower();
}

function setCurl(v) {
  G.curl = v;
  $('curlLeft').classList.toggle('active', v === -1);
  $('curlNone').classList.toggle('active', v === 0);
  $('curlRight').classList.toggle('active', v === 1);
}
$('curlLeft').addEventListener('click', () => setCurl(-1));
$('curlNone').addEventListener('click', () => setCurl(0));
$('curlRight').addEventListener('click', () => setCurl(1));
$('restartBtn').addEventListener('click', newMatch);

const sweepBtn = $('sweepBtn');
sweepBtn.addEventListener('pointerdown', e => { e.preventDefault(); if (G.phase === 'sliding') G.sweeping = true; });
['pointerup', 'pointerleave', 'pointercancel'].forEach(ev =>
  sweepBtn.addEventListener(ev, () => { G.sweeping = false; }));

