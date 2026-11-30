/* QG: the tiny shared engine behind every game in the arcade.
   A game calls QG.run({...}) with reset / tap / update / draw and gets the loop,
   scaling to any screen, score + best score, sound, particles, shake and the
   ready / game-over screens for free. All game coordinates are 400 x 700. */
(function () {
  const LW = 400, LH = 700;
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
  };

  /* ---------- sound ---------- */
  let actx = null, muted = store.get('qg_mute') === '1';
  function audio() {
    if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} }
    if (actx && actx.state === 'suspended') actx.resume();
    return actx;
  }
  function beep(f, d = 0.1, type = 'square', vol = 0.1, slide = 0) {
    if (muted) return;
    const a = audio(); if (!a) return;
    const o = a.createOscillator(), g = a.createGain(), t = a.currentTime;
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + d);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d + 0.02);
  }

  const S = { mode: 'ready', score: 0, best: 0, newBest: false, overT: 0, t: 0 };
  const parts = [], pops = [];
  let shakeAmt = 0, flashA = 0, flashC = '#fff';

  const QG = {
    LW, LH, state: S, beep,
    rand: (a, b) => a + Math.random() * (b - a),
    clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
    add(n = 1) { S.score += n; },
    die() {
      if (S.mode !== 'play') return;
      S.mode = 'over'; S.overT = 0; shakeAmt = 14; flashA = 0.5; flashC = '#fff';
      beep(260, 0.5, 'sawtooth', 0.14, -200);
      if (S.score > S.best) { S.best = S.score; S.newBest = S.score > 0; store.set('qg_best_' + QG.id, S.score); }
    },
    shake(m = 8) { shakeAmt = Math.max(shakeAmt, m); },
    flash(a = 0.3, c = '#fff') { flashA = a; flashC = c; },
    burst(x, y, color, n = 14, speed = 220, life = 0.6) {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * 6.283, s = speed * (0.3 + Math.random() * 0.7);
        parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life, max: life, c: color, r: 2 + Math.random() * 3 });
      }
    },
    pop(text, x, y, color = '#fff', size = 26) { pops.push({ text, x, y, color, size, t: 0 }); },
  };

  QG.run = function (g) {
    QG.id = g.id;
    const cv = document.getElementById('c'), ctx = cv.getContext('2d');
    S.best = +store.get('qg_best_' + g.id) || 0;
    document.body.style.background = g.bg || '#111';
    let scale = 1, ox = 0, oy = 0, dpr = 1, last = 0;

    function resize() {
      dpr = window.devicePixelRatio || 1;
      cv.width = Math.round(innerWidth * dpr); cv.height = Math.round(innerHeight * dpr);
      scale = Math.min(innerWidth / LW, innerHeight / LH);
      ox = (innerWidth - LW * scale) / 2; oy = (innerHeight - LH * scale) / 2;
    }
    window.addEventListener('resize', resize); resize();

    function start() {
      S.mode = 'play'; S.score = 0; S.newBest = false; parts.length = 0; pops.length = 0;
      g.reset();
    }
    function press(x, y) {
      audio();
      if (x > LW - 52 && y < 52) { muted = !muted; store.set('qg_mute', muted ? '1' : '0'); beep(600, 0.05); return; }
      if (S.mode === 'ready') { start(); if (g.tapOnStart) g.tap(x, y); }
      else if (S.mode === 'over') { if (S.overT > 0.45) { start(); if (g.tapOnStart) g.tap(x, y); } }
      else g.tap(x, y);
    }
    cv.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      press((e.clientX - ox) / scale, (e.clientY - oy) / scale);
    });
    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      const k = e.code;
      if (k === 'ArrowLeft' || k === 'KeyA') { if (S.mode === 'play' && g.key) g.key('left'); else if (S.mode !== 'play') press(LW / 2, LH / 2); }
      else if (k === 'ArrowRight' || k === 'KeyD') { if (S.mode === 'play' && g.key) g.key('right'); else if (S.mode !== 'play') press(LW / 2, LH / 2); }
      else if (k === 'Space' || k === 'Enter' || k === 'ArrowUp' || k === 'ArrowDown') { e.preventDefault(); press(LW / 2, LH / 2); }
    });
    window.addEventListener('contextmenu', (e) => e.preventDefault());

    g.reset();

    function overlay(c) {
      c.textAlign = 'center';
      if (S.mode === 'ready') {
        c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(0, 0, LW, LH);
        c.fillStyle = '#fff'; c.font = '900 54px "Trebuchet MS", system-ui, sans-serif';
        c.shadowColor = g.accent || '#0ff'; c.shadowBlur = 24; c.fillText(g.name, LW / 2, 270); c.shadowBlur = 0;
        c.font = '600 19px "Trebuchet MS", system-ui, sans-serif'; c.fillStyle = '#e8e8f4';
        (g.hint || '').split('\n').forEach((l, i) => c.fillText(l, LW / 2, 318 + i * 26));
        const p = 0.6 + 0.4 * Math.sin(S.t * 5);
        c.globalAlpha = p; c.font = '900 26px "Trebuchet MS", system-ui, sans-serif'; c.fillStyle = g.accent || '#0ff';
        c.fillText('TAP TO START', LW / 2, 440); c.globalAlpha = 1;
        if (S.best) { c.font = '700 18px "Trebuchet MS", system-ui, sans-serif'; c.fillStyle = '#ffd86b'; c.fillText('BEST  ' + S.best, LW / 2, 480); }
      } else if (S.mode === 'over') {
        const k = Math.min(1, S.overT * 4);
        c.fillStyle = 'rgba(0,0,0,' + 0.55 * k + ')'; c.fillRect(0, 0, LW, LH);
        c.globalAlpha = k; c.save(); c.translate(LW / 2, 0); c.scale(0.8 + 0.2 * k, 0.8 + 0.2 * k);
        c.fillStyle = '#fff'; c.font = '900 46px "Trebuchet MS", system-ui, sans-serif'; c.fillText('GAME OVER', 0, 250 / (0.8 + 0.2 * k));
        c.font = '900 92px "Trebuchet MS", system-ui, sans-serif'; c.fillStyle = g.accent || '#0ff';
        c.fillText(S.score, 0, 350 / (0.8 + 0.2 * k));
        c.font = '800 22px "Trebuchet MS", system-ui, sans-serif'; c.fillStyle = S.newBest ? '#ffd86b' : '#cfd0e6';
        c.fillText(S.newBest ? '★ NEW BEST ★' : 'BEST  ' + S.best, 0, 396 / (0.8 + 0.2 * k));
        c.restore();
        if (S.overT > 0.45) {
          c.globalAlpha = 0.6 + 0.4 * Math.sin(S.t * 6);
          c.font = '900 26px "Trebuchet MS", system-ui, sans-serif'; c.fillStyle = '#fff'; c.fillText('TAP TO RETRY', LW / 2, 480);
        }
        c.globalAlpha = 1;
      }
    }

    function frame(now) {
      requestAnimationFrame(frame);
      const dt = Math.min(0.033, (now - (last || now)) / 1000); last = now;
      S.t += dt;
      if (S.mode === 'play') g.update(dt, S);
      else if (S.mode === 'ready' && g.idle) g.idle(dt);
      else if (S.mode === 'over') S.overT += dt;
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i]; p.life -= dt;
        if (p.life <= 0) { parts.splice(i, 1); continue; }
        p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt;
      }
      for (let i = pops.length - 1; i >= 0; i--) { pops[i].t += dt; if (pops[i].t > 0.8) pops.splice(i, 1); }
      shakeAmt *= Math.pow(0.001, dt); flashA = Math.max(0, flashA - dt * 2);

      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
      const sx = (Math.random() - 0.5) * shakeAmt, sy = (Math.random() - 0.5) * shakeAmt;
      ctx.setTransform(dpr * scale, 0, 0, dpr * scale, (ox + sx * scale) * dpr, (oy + sy * scale) * dpr);
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, LW, LH); ctx.clip();
      g.draw(ctx, S);
      for (const p of parts) { ctx.globalAlpha = Math.max(0, p.life / p.max); ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill(); }
      ctx.globalAlpha = 1; ctx.textAlign = 'center';
      for (const p of pops) {
        const k = p.t / 0.8; ctx.globalAlpha = 1 - k * k; ctx.fillStyle = p.color;
        ctx.font = '900 ' + p.size + 'px "Trebuchet MS", system-ui, sans-serif'; ctx.fillText(p.text, p.x, p.y - k * 40);
      }
      ctx.globalAlpha = 1;
      if (flashA > 0) { ctx.globalAlpha = flashA; ctx.fillStyle = flashC; ctx.fillRect(0, 0, LW, LH); ctx.globalAlpha = 1; }
      if (S.mode !== 'ready') {
        ctx.font = '900 60px "Trebuchet MS", system-ui, sans-serif'; ctx.fillStyle = '#fff';
        ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 10; ctx.fillText(S.score, LW / 2, 82); ctx.shadowBlur = 0;
        if (S.mode === 'play') { ctx.font = '700 15px "Trebuchet MS", system-ui, sans-serif'; ctx.fillStyle = 'rgba(255,255,255,.65)'; ctx.fillText('BEST ' + Math.max(S.best, S.score), LW / 2, 104); }
      }
      if (g.hud && S.mode === 'play') g.hud(ctx);
      overlay(ctx);
      ctx.font = '22px sans-serif'; ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.textAlign = 'right';
      ctx.fillText(muted ? '🔇' : '🔊', LW - 12, 32);
      ctx.restore();
    }
    requestAnimationFrame(frame);
  };

  window.QG = QG;
})();
