/* ---------------- HUD (DOM) sync ---------------- */
function syncHud() {
  $('scoreYou').textContent = G.scores.you;
  $('scoreCpu').textContent = G.scores.cpu;
  $('endLabel').textContent = 'End ' + G.end + ' / ' + TOTAL_ENDS;
  $('hammerYou').classList.toggle('on', G.hammer === 'you');
  $('hammerCpu').classList.toggle('on', G.hammer === 'cpu');
  const dots = t => '●'.repeat(STONES_PER_END - G.thrown[t]) + '○'.repeat(G.thrown[t]);
  $('stonesLeft').textContent = 'You ' + dots('you') + '   CPU ' + dots('cpu');
  $('turnText').textContent =
    G.phase === 'aim' ? 'Your turn — drag on the ice to aim, release to throw. White tick = draw weight.'
    : G.phase === 'aiWait' ? 'CPU is lining up its shot…'
    : G.phase === 'sliding' ? (G.active && G.active.team === 'you'
        ? 'Stone away! Hold Space / press on the ice to sweep 🧹'
        : 'CPU stone sliding…')
    : '';
  syncPower();
}
function syncPower() {
  $('powerFill').style.width = (G.phase === 'aim' ? G.aimPower * 100 : 0) + '%';
}

let overlayAction = null;
function showOverlay(title, html, btn, action) {
  $('overlayTitle').textContent = title;
  $('overlayText').innerHTML = html;
  $('overlayBtn').textContent = btn;
  overlayAction = action;
  $('overlay').classList.remove('hidden');
}
function hideOverlay() { $('overlay').classList.add('hidden'); }
$('overlayBtn').addEventListener('click', () => { if (overlayAction) overlayAction(); });

