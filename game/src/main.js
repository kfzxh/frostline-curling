/* ---------------- Main loop ---------------- */
let lastT = performance.now();
function frame(now) {
  const dt = Math.min(0.033, (now - lastT) / 1000);
  lastT = now;
  G.time += dt;
  if (G.messageT > 0) G.messageT -= dt;
  pollKeys(dt);

  if (G.phase === 'aiWait') {
    G.aiTimer -= dt;
    if (G.aiTimer <= 0) aiThrow();
  }
  if (G.phase === 'sliding') {
    // CPU sweeps its own delivery when it decided to
    if (G.active && G.active.team === 'cpu') G.sweeping = !!G.cpuSweep;
    stepPhysics(dt);
    if (allStopped()) { G.cpuSweep = false; resolveDelivery(); }
  }
  // fade brush trail slowly so the swept path stays readable
  for (const t of G.trails) t.life = Math.max(0.18, t.life - dt * 0.055);
  for (let i = G.particles.length - 1; i >= 0; i--) {
    const p = G.particles[i];
    p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
    if (p.life <= 0) G.particles.splice(i, 1);
  }
  sweepBtn.classList.toggle('sweeping', G.sweeping && G.phase === 'sliding');
  draw();
  requestAnimationFrame(frame);
}

newMatch();
applyShotPreset();
requestAnimationFrame(frame);
