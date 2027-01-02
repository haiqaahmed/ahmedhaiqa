// The matchbox that guards a locked project. A link with data-matchbox opens it.
// The password is not stored here: it is right only if it can unscramble the page (see lock.mjs).
(() => {
  const link = document.querySelector('[data-matchbox]');
  if (!link) return;
  const page = link.getAttribute('href');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tidy = (text) => text.toLowerCase().replace(/[^a-z0-9]/g, '');
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  const store = { set: (v) => { try { sessionStorage.setItem('scotiabank', v); return true; } catch { return false; } } };

  const loadLocked = () => new Promise((done, fail) => {
    if (window.LOCKED) return done(window.LOCKED);
    const s = document.createElement('script');
    s.src = new URL('locked.js', link.href).href;
    s.onload = () => done(window.LOCKED);
    s.onerror = fail;
    document.head.append(s);
  });

  const sticks = Array.from({ length: 11 }, (_, i) => i === 6 ? '' : `<i style="left:${3 + i * 18.4}px;top:${2 + (i * 7) % 5}px"></i>`).join('');
  const box = document.createElement('dialog');
  box.className = 'matchbox';
  box.setAttribute('aria-label', 'Scotiabank is password protected');
  box.innerHTML = `
    <div class="mb-view"><div class="mb-stage">
      <div class="mb-box">
        <div class="mb-tray"><b class="back"></b><b class="wall l"></b><b class="wall r"></b><b class="wall t"></b><b class="wall u"></b><div class="mb-sticks">${sticks}</div></div>
        <b class="face front"></b><b class="face rear"></b><b class="face strip left"></b><b class="face strip right"><u></u></b>
      </div>
    </div></div>
    <div class="mb-view"><div class="mb-stage">
      <div class="mb-match"><i></i><s class="mb-dot"></s><div class="mb-flame"><canvas width="414" height="598"></canvas></div></div>
    </div></div>
    <canvas class="mb-sparks"></canvas>
    <form autocomplete="off">
      <label for="mb-word">Password</label>
      <div><input id="mb-word" type="password" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="go"><button>Strike</button></div>
      <p role="status"></p>
    </form>
    <div class="mb-light"></div>
    <button class="mb-close" type="button" aria-label="Close">×</button>`;
  document.body.append(box);
  const $ = (s) => box.querySelector(s);
  const stages = box.querySelectorAll('.mb-stage');
  const [body, tray, match, flame, trail, form, input, status, light, canvas] =
    ['.mb-box', '.mb-tray', '.mb-match', '.mb-flame', '.strip.right u', 'form', 'input', 'p', '.mb-light', '.mb-sparks'].map($);
  const pen = canvas.getContext('2d');

  // Sounds: a tiny scratch for each letter and a "choop" when it lights
  let audio;
  const noise = (length, from, to, volume, q = 0.8) => {
    if (!audio) return;
    const t = audio.currentTime, n = Math.ceil(audio.sampleRate * length);
    const buffer = audio.createBuffer(1, n, audio.sampleRate), data = buffer.getChannelData(0);
    for (let i = 0; i < n; i++) data[i] = Math.random() * 2 - 1;
    const source = audio.createBufferSource(), filter = audio.createBiquadFilter(), gain = audio.createGain();
    source.buffer = buffer;
    filter.type = 'bandpass'; filter.Q.value = q;
    filter.frequency.setValueAtTime(from, t);
    filter.frequency.exponentialRampToValueAtTime(to, t + length);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(volume, t + length * 0.12);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
    source.connect(filter).connect(gain).connect(audio.destination);
    source.start();
  };
  const scratch = () => noise(0.09, 3800, 5200, 0.12);
  const choop = () => { noise(0.2, 4200, 6500, 0.3); setTimeout(() => { noise(0.5, 500, 1900, 0.75, 0.6); noise(1.3, 900, 350, 0.18); }, 130); };

  // Sparks and smoke
  let bits = [], drawing = 0;
  const head = () => { const r = $('.mb-dot').getBoundingClientRect(); return [r.left, r.top]; };
  const puff = (kind, count) => {
    if (calm) return;
    const [x, y] = head();
    for (let i = 0; i < count; i++) bits.push(kind === 'spark'
      ? { kind, x, y, vx: (Math.random() - 0.65) * 7, vy: -Math.random() * 6 - 0.5, life: 1, fade: 0.04 + Math.random() * 0.04, size: 1 + Math.random() * 1.6 }
      : { kind, x: x + (Math.random() - 0.5) * 8, y, vx: (Math.random() - 0.5) * 0.7, vy: -0.8 - Math.random(), life: 1, fade: 0.014 + Math.random() * 0.008, size: 5 + Math.random() * 6 });
    if (!drawing) drawing = requestAnimationFrame(paint);
  };
  const paint = () => {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(innerWidth * ratio) || canvas.height !== Math.round(innerHeight * ratio)) { canvas.width = Math.round(innerWidth * ratio); canvas.height = Math.round(innerHeight * ratio); }
    pen.setTransform(ratio, 0, 0, ratio, 0, 0);
    pen.clearRect(0, 0, innerWidth, innerHeight);
    bits = bits.filter((b) => (b.life -= b.fade) > 0);
    for (const b of bits) {
      b.x += b.vx; b.y += b.vy;
      if (b.kind === 'spark') { b.vy += 0.28; pen.strokeStyle = `rgba(255, ${90 + b.life * 80}, 20, ${b.life})`; pen.lineWidth = b.size; pen.beginPath(); pen.moveTo(b.x, b.y); pen.lineTo(b.x - b.vx * 1.6, b.y - b.vy * 1.6); pen.stroke(); }
      else { b.size += 0.35; pen.fillStyle = `rgba(110, 112, 122, ${b.life * 0.13})`; pen.beginPath(); pen.arc(b.x, b.y, b.size, 0, 7); pen.fill(); }
    }
    drawing = bits.length ? requestAnimationFrame(paint) : 0;
  };

  // Poses. The parts are always in this order so they blend smoothly.
  const pose = (x, y, z, rx, rz, ry) => ({ transform: `translate3d(${x}px, ${y}px, ${z}px) rotateX(${rx}deg) rotateZ(${rz}deg) rotateY(${ry}deg)` });
  const hold = (x, y, z, turn, size) => `translate3d(${x}px, ${y}px, ${z}px) rotate(${turn}deg) scale(${size})`;
  const tuck = (y) => ({ clipPath: `inset(0 0 ${400 - y}px 0)` });
  const along = (p) => hold(-168 + p * 336, -6, 124, -34 + p * 10, 0.68);
  let putOut = () => {};
  let moves = [], ready = false, busy = false, run = 0;

  const play = () => {
    const time = 1500, all = { duration: time, fill: 'both' };
    const soft = 'cubic-bezier(.45,.05,.25,1)', land = 'cubic-bezier(.16,.8,.3,1)';
    moves = [
      body.animate([
        { offset: 0, easing: land, ...pose(60, -260, -5200, 30, -30, -250) },
        { offset: 0.33, easing: soft, ...pose(0, 0, 0, 0, 0, 0) },
        { offset: 0.38, easing: soft, ...pose(0, 0, 0, 0, 0, 0) },
        { offset: 0.52, easing: 'linear', ...pose(0, 112, 0, 0, 0, 0) },
        { offset: 0.72, easing: soft, ...pose(0, 112, 0, 0, 0, 0) },
        { offset: 0.94, ...pose(0, -60, 0, -28, 90, -90) },
        { offset: 1, ...pose(0, -60, 0, -28, 90, -90) }], all),
      tray.animate([
        { offset: 0, transform: 'translateY(0)' }, { offset: 0.38, easing: soft, transform: 'translateY(0)' },
        { offset: 0.52, transform: 'translateY(-150px)' }, { offset: 0.7, easing: soft, transform: 'translateY(-150px)' },
        { offset: 0.8, transform: 'translateY(0)' }, { offset: 1, transform: 'translateY(0)' }], all),
      match.animate([
        // "tuck" hides the end of the match that is still under the label
        { offset: 0, opacity: 0, transform: hold(14, -168, 42, 0, 1), ...tuck(-27) },
        { offset: 0.38, opacity: 1, easing: soft, transform: hold(14, -168, 42, 0, 1), ...tuck(-27) },
        { offset: 0.52, opacity: 1, easing: soft, transform: hold(14, -206, 42, 0, 1), ...tuck(123) },
        { offset: 0.66, opacity: 1, easing: 'ease-in', transform: hold(14, -286, 42, 0, 1), ...tuck(203) },
        { offset: 0.71, opacity: 1, easing: 'ease-out', transform: hold(-14, -290, 100, -10, 0.95), ...tuck(350) },
        { offset: 0.8, opacity: 1, easing: soft, transform: hold(-60, -200, 260, -52, 0.8), ...tuck(400) },
        { offset: 0.96, opacity: 1, transform: along(0), ...tuck(400) }, { offset: 1, opacity: 1, transform: along(0), ...tuck(400) }], all),
      // Step back while the box opens, so it never covers the password field
      ...[...box.querySelectorAll('.mb-view')].map((view) => view.animate([
        { offset: 0, transform: 'none' }, { offset: 0.33, easing: soft, transform: 'none' }, { offset: 0.5, transform: 'translateY(-24px) scale(.68)' },
        { offset: 0.76, easing: soft, transform: 'translateY(-24px) scale(.68)' }, { offset: 0.94, transform: 'none' }, { offset: 1, transform: 'none' }], { duration: time })),
      form.animate([{ offset: 0, opacity: 0, translate: '0 14px' }, { offset: 0.2, opacity: 1, translate: '0 0' }, { offset: 1, opacity: 1, translate: '0 0' }], all),
    ];
    if (calm) skip();
    const mine = ++run;
    Promise.all(moves.map((m) => m.finished)).then(() => {
      if (mine !== run) return;
      match.style.transform = along(reach());
      match.style.opacity = 1;
      moves[2].cancel();
      ready = true;
    }).catch(() => {});
  };
  const skip = () => { if (!ready) moves.forEach((m) => m.finish()); };

  const fit = () => {
    const v = window.visualViewport, h = v ? v.height : innerHeight;
    box.style.setProperty('--h', `${h}px`);
    stages.forEach((stage) => { stage.style.scale = Math.min(1.15, innerWidth / 500, h / 740); });
  };

  const open = () => {
    if (box.open) return;
    try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch { /* no sound */ }
    loadLocked().catch(() => {});
    ready = busy = false;
    form.reset();
    typed = 0;
    status.textContent = '';
    match.className = 'mb-match';
    match.style.cssText = '';
    light.className = 'mb-light';
    trail.style.clipPath = 'inset(100% 0 0)';
    putOut();
    fit();
    box.showModal();
    play();
    input.focus({ preventScroll: true }); // ready to type straight away
  };
  const close = () => { run++; putOut(); moves.forEach((m) => m.cancel()); if (box.open) box.close(); link.focus({ preventScroll: true }); };
  const go = (word) => { location.href = store.set(word) ? page : `${page}#${encodeURIComponent(word)}`; };

  const place = (p, ms) => {
    match.style.transition = trail.style.transition = `transform ${ms}ms cubic-bezier(.3,.7,.3,1), clip-path ${ms}ms cubic-bezier(.3,.7,.3,1)`;
    match.style.transform = along(p);
    trail.style.clipPath = `inset(${100 - p * 100}% 0 0)`;
  };

  // Turns the scrambled page back into text; fails if the password is wrong
  const unlock = async (word) => {
    const { salt, iv, data, rounds } = await loadLocked();
    const bytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(word), 'PBKDF2', false, ['deriveKey']);
    const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes(salt), iterations: rounds }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    return crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes(iv) }, key, bytes(data));
  };

  let typed = 0;
  const reach = () => Math.min(0.86, input.value.length / 12);
  input.addEventListener('input', () => {
    if (busy) return;
    const n = input.value.length;
    status.textContent = '';
    skip(); // typing ends the opening
    place(reach(), 170);
    if (n > typed) { scratch(); setTimeout(() => puff('spark', 3), 60); }
    typed = n;
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const word = tidy(input.value);
    if (busy || !word) return;
    busy = true;
    const mine = run;
    let right = false, broken = false;
    try { await loadLocked(); } catch { broken = true; }
    if (!broken) right = await unlock(word).then(() => true, () => false);
    if (mine !== run) return;
    if (broken) { status.textContent = 'Something didn’t load. Try again.'; busy = false; return; }
    if (right) {
      input.blur();
      choop();
      place(1, 130);
      await wait(100);
      puff('spark', 34);
      putOut = startFlame($('.mb-flame canvas'));
      match.classList.add('is-lit');
      form.classList.add('is-done');
      await wait(100);
      match.style.transition = 'transform 450ms cubic-bezier(.3,0,.2,1)';
      match.style.transform = hold(40, -30, 300, -14, 0.8);
      await wait(calm ? 100 : 450);
      if (mine !== run) return;
      const [x, y] = head();
      light.style.setProperty('--x', `${x}px`);
      light.style.setProperty('--y', `${y}px`);
      light.classList.add('is-on');
      await wait(calm ? 100 : 400);
      if (mine === run) go(word);
    } else {
      noise(0.2, 3000, 4400, 0.2);
      place(1, 150);
      await wait(150);
      puff('smoke', 14);
      await wait(250);
      if (mine !== run) return;
      input.value = '';
      typed = 0;
      place(0, 250);
      status.textContent = 'It didn’t light. Try again.';
      await wait(250);
      busy = false;
      input.focus({ preventScroll: true });
    }
  });

  // Fetch the pictures early so nothing pops in
  link.closest('.project').addEventListener('pointerenter', () => ['match', 'match-burnt', 'match-2', 'match-3', 'match-4', 'striker', 'scrape', 'card'].forEach((name) => { new Image().src = `images/match/${name}.webp`; }), { once: true });
  link.addEventListener('click', (event) => { if (event.metaKey || event.ctrlKey || event.shiftKey) return; event.preventDefault(); open(); });
  box.addEventListener('click', (event) => { if (event.target.closest('.mb-close')) close(); else if (!event.target.closest('form')) skip(); });
  box.addEventListener('cancel', (event) => { event.preventDefault(); close(); });
  addEventListener('resize', fit);
  window.visualViewport?.addEventListener('resize', fit);
  // Coming back with the browser's Back button
  addEventListener('pageshow', (event) => { if (event.persisted && box.open) close(); });
  // Sent here from the locked page
  if (new URLSearchParams(location.search).has('scotiabank')) { history.replaceState(null, '', location.pathname + location.hash); open(); }
})();
