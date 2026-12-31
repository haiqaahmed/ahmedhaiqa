// Lore: scrolling down pans sideways along a wall while photos slap down in stop motion,
// each one to a tabla beat, with rustling paper and cassette hiss.
// Click a photo: a film camera clicks, and it floats up with its stickers.
//
// TO WRITE YOUR CAPTIONS: change caption below. Short ones look best, up to about 45 letters.
// Leave it as '' for no caption sticker.
//   photo     the file in images/lore
//   alt       describes the picture for people who can't see it
//   plate     the caption's sticker: truck, sharbat, matchbox or ajrak
//   stickers  up to two of: chai, mango, jhumka, rickshaw, kite, flower, tabla, bangles
//   shape     width divided by height
//   size      how tall it is       (100 = the height of the window)
//   x         where it lands along the wall, in the same units
//   y         how far down, from 0 (top) to 1 (bottom)
//   tilt      degrees
const LORE = [
  // Already on the wall when the page opens
  { photo: 'colourful-houses.webp', caption: 'Your caption here', plate: 'truck', stickers: ['rickshaw', 'kite'], alt: 'A row of blue, red and orange townhouses under a cloudy sky', shape: 0.75, size: 80, x: -44, y: 0.54, tilt: -5 },
  { photo: 'waterfront-cats.webp', caption: 'Your caption here', plate: 'matchbox', stickers: ['chai', 'flower'], alt: 'Cats sitting in the sun on a waterfront', shape: 0.75, size: 80, x: 48, y: 0.47, tilt: 5 },
  { photo: 'portrait.webp', caption: 'Your caption here', plate: 'sharbat', stickers: ['jhumka', 'flower'], alt: 'A woman with long dark hair smiling on a city street', shape: 0.667, size: 78, x: 2, y: 0.52, tilt: 2 },
  // These land one by one
  { photo: 'record-shop.webp', caption: 'Your caption here', plate: 'ajrak', stickers: ['tabla', 'mango'], alt: 'A record shop with walls full of vinyl', shape: 0.75, size: 74, x: 80, y: 0.57, tilt: -4 },
  { photo: 'evening-path.webp', caption: 'Your caption here', plate: 'matchbox', stickers: ['flower', 'kite'], alt: 'A path through a park at dusk under a purple and orange sky', shape: 0.75, size: 80, x: 114, y: 0.46, tilt: 3 },
  { photo: 'desk-cat.webp', caption: 'Your caption here', plate: 'sharbat', stickers: ['chai', 'bangles'], alt: 'A cat lying behind a pink keyboard, watching a mouse on a computer screen', shape: 0.75, size: 72, x: 147, y: 0.57, tilt: -3 },
  { photo: 'kayak.webp', caption: 'Your caption here', plate: 'truck', stickers: ['mango', 'flower'], alt: 'Someone paddling a kayak on a calm lake', shape: 0.75, size: 78, x: 181, y: 0.46, tilt: 4 },
  { photo: 'suitcase-books.webp', caption: 'Your caption here', plate: 'ajrak', stickers: ['chai', 'tabla'], alt: 'Open suitcases full of second-hand books outside a shop', shape: 0.75, size: 82, x: 215, y: 0.55, tilt: -6 },
  { photo: 'creek.webp', caption: 'Your caption here', plate: 'matchbox', stickers: ['kite', 'mango'], alt: 'A rocky creek running through a green forest', shape: 0.5625, size: 86, x: 247, y: 0.48, tilt: -2 },
  { photo: 'laptop.webp', caption: 'Your caption here', plate: 'truck', stickers: ['bangles', 'chai'], alt: 'A laptop showing an online class about mixed reality', shape: 0.75, size: 70, x: 279, y: 0.57, tilt: 5 },
  { photo: 'ivy-shop.webp', caption: 'Your caption here', plate: 'ajrak', stickers: ['rickshaw', 'jhumka'], alt: 'A corner shop covered in ivy, below a mural of a child', shape: 0.667, size: 84, x: 311, y: 0.47, tilt: -4 },
  { photo: 'graduation.webp', caption: 'Your caption here', plate: 'sharbat', stickers: ['flower', 'bangles'], alt: 'Navy, white and gold balloons at a class of 2026 graduation party', shape: 0.75, size: 78, x: 346, y: 0.55, tilt: 3 },
];
const LORE_FPS = 12; // lower is choppier
const LORE_VOLUME = 0.55; // 0 is silent, 1 is loud
// How loud each layer is within that
const LORE_PAPER = 0.5; // rustling as the photos slide past
const LORE_CAMERA = 0.8; // the shutter when a photo is clicked, and the film winding on after
const LORE_TAPE = 0.05; // cassette hiss; it fades out when nothing is moving

/* ---- the sounds, made in the browser ---- */
const loreSound = (() => {
  let ctx = null;
  let out = null;
  let noise = null;
  let papers = [];
  let tape = null;
  let quiet = 0;
  let lastRustle = 0;
  // Browsers only allow sound after a click, and opening Lore from the menu is one.
  // Rustling paper is lots of tiny crackles, bunched together in waves
  function rustleOf(seconds) {
    const n = Math.ceil(ctx.sampleRate * seconds);
    const b = ctx.createBuffer(1, n, ctx.sampleRate);
    const d = b.getChannelData(0);
    const crinkles = Math.round(seconds * 260);
    for (let c = 0; c < crinkles; c++) {
      const t = Math.random();
      const swell = Math.sin(Math.PI * t) ** 1.4 * (0.45 + 0.55 * Math.abs(Math.sin(t * 9 + seconds * 20)));
      const start = Math.floor(t * n);
      const len = Math.floor(ctx.sampleRate * (0.0012 + Math.random() ** 3 * 0.012));
      const level = Math.random() ** 2.2 * swell;
      for (let i = 0; i < len && start + i < n; i++) d[start + i] += (Math.random() * 2 - 1) * level * (1 - i / len) ** 2;
    }
    for (let i = 0; i < n; i++) d[i] += (Math.random() * 2 - 1) * 0.03 * Math.sin((Math.PI * i) / n) ** 2;
    return b;
  }
  const wake = () => {
    if (ctx && ctx.state === 'running') return;
    if (ctx) ctx.close().catch(() => {});
    try {
      ctx = new AudioContext();
      out = ctx.createGain();
      out.gain.value = LORE_VOLUME;
      const soft = ctx.createDynamicsCompressor(); // keeps loud hits from crackling
      soft.threshold.value = -10;
      soft.ratio.value = 8;
      soft.attack.value = 0.002;
      out.connect(soft).connect(ctx.destination);
      noise = ctx.createBuffer(1, ctx.sampleRate * 0.1, ctx.sampleRate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      papers = [0.42, 0.55, 0.36].map(rustleOf);
      tape = null;
      ctx.resume().catch(() => {});
    } catch { ctx = null; }
  };
  addEventListener('click', wake, true);
  addEventListener('keydown', wake, true);

  function tone(from, to, level, fade, at, glide = 0.04) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.setValueAtTime(from, at);
    o.frequency.exponentialRampToValueAtTime(to, at + glide);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(level, at + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, at + fade);
    o.connect(g).connect(out);
    o.start(at);
    o.stop(at + fade + 0.02);
  }
  function slap(pitch, level, fade, at) {
    const s = ctx.createBufferSource();
    const f = ctx.createBiquadFilter();
    const g = ctx.createGain();
    s.buffer = noise;
    f.type = 'bandpass';
    f.frequency.value = pitch;
    f.Q.value = 0.9;
    g.gain.setValueAtTime(level, at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + fade);
    s.connect(f).connect(g).connect(out);
    s.start(at, Math.random() * 0.03);
    s.stop(at + fade + 0.01);
  }
  // The strokes a tabla player calls out: na and tin on the small drum, ge on the big one, dha is both
  const strokes = {
    na(at) { [[1, 0.3, 0.26], [2.01, 0.3, 0.3], [3.02, 0.16, 0.2], [4.05, 0.06, 0.12]].forEach(([m, l, f]) => tone(311 * m * 1.03, 311 * m, l, f, at, 0.02)); slap(2600, 0.5, 0.03, at); },
    tin(at) { [[1, 0.42, 0.55], [2.01, 0.16, 0.4], [3.02, 0.05, 0.2]].forEach(([m, l, f]) => tone(311 * m * 1.05, 311 * m, l, f, at, 0.03)); slap(1500, 0.22, 0.03, at); },
    ge(at) { tone(82, 124, 0.85, 0.5, at, 0.16); tone(164, 240, 0.16, 0.24, at, 0.14); slap(420, 0.5, 0.045, at); },
    ke(at) { slap(700, 0.75, 0.05, at); slap(1900, 0.25, 0.03, at); },
    dha(at) { strokes.na(at); strokes.ge(at); },
    dhin(at) { strokes.tin(at); strokes.ge(at); },
  };
  const KEHERWA = ['dha', 'ge', 'na', 'tin', 'na', 'ke', 'dhin', 'na']; // a folk beat of eight
  // A film camera: the mirror flips up, the shutter opens, everything snaps back
  const shutter = (at) => {
    const v = LORE_CAMERA;
    slap(3400, 0.7 * v, 0.014, at); tone(240, 150, 0.22 * v, 0.05, at, 0.02);
    slap(5200, 0.4 * v, 0.01, at + 0.034);
    slap(2300, 0.95 * v, 0.022, at + 0.098); tone(190, 110, 0.32 * v, 0.07, at + 0.098, 0.03);
    slap(4300, 0.3 * v, 0.012, at + 0.126);
  };
  // The lever winding the film on
  const wind = (at) => {
    for (let i = 0; i < 9; i++) slap(2100 + i * 130, (0.16 + i * 0.012) * LORE_CAMERA, 0.012, at + i * 0.034 + Math.random() * 0.005);
    slap(1500, 0.42 * LORE_CAMERA, 0.024, at + 0.35);
  };
  // Tape hiss that wavers slightly, with a faint motor hum
  function startTape() {
    const n = ctx.sampleRate * 3;
    const b = ctx.createBuffer(1, n, ctx.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    for (let i = 0; i < 2000; i++) d[i] = (d[i] * i + d[n - 2000 + i] * (2000 - i)) / 2000; // no click where it loops
    for (let i = 0; i < 9; i++) d[Math.floor(Math.random() * n)] = 5; // specks on the tape
    const hiss = ctx.createBufferSource();
    const low = ctx.createBiquadFilter();
    const high = ctx.createBiquadFilter();
    const flutter = ctx.createGain();
    tape = ctx.createGain();
    hiss.buffer = b;
    hiss.loop = true;
    low.type = 'highpass'; low.frequency.value = 900;
    high.type = 'lowpass'; high.frequency.value = 6200;
    tape.gain.value = 0.0001;
    [[0.7, 0.18], [6.3, 0.07]].forEach(([speed, depth]) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = speed;
      g.gain.value = depth;
      o.connect(g).connect(flutter.gain);
      o.start();
    });
    const hum = ctx.createOscillator();
    const humGain = ctx.createGain();
    hum.frequency.value = 100;
    humGain.gain.value = 0.16;
    hiss.connect(low).connect(high).connect(flutter).connect(tape);
    hum.connect(humGain).connect(tape);
    tape.connect(out);
    hiss.start();
    hum.start();
  }
  const fadeTape = (level, speed) => { if (tape) tape.gain.setTargetAtTime(level, ctx.currentTime, speed); };
  const stopTape = (speed = 0.9) => { clearTimeout(quiet); fadeTape(0.0001, speed); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopTape(0.05); });

  function rustle(level) {
    const now = ctx.currentTime;
    if (now - lastRustle < 0.3) return;
    lastRustle = now;
    const s = ctx.createBufferSource();
    const f = ctx.createBiquadFilter();
    const g = ctx.createGain();
    s.buffer = papers[Math.floor(Math.random() * papers.length)];
    s.playbackRate.value = 0.8 + Math.random() * 0.45;
    f.type = 'bandpass';
    f.frequency.value = 2600 + Math.random() * 1200;
    f.Q.value = 0.5;
    g.gain.value = level * LORE_PAPER * 2;
    s.connect(f).connect(g).connect(out);
    s.start(now + 0.005);
  }
  const ready = () => ctx && ctx.state === 'running' && LORE_VOLUME > 0;
  return {
    land(i, wait) { if (ready()) strokes[KEHERWA[((i % 8) + 8) % 8]](ctx.currentTime + 0.01 + wait); },
    // The wall is moving: tape up, paper rustling. The tape stops a few seconds after things settle.
    moving(speed) {
      if (!ready()) return;
      this.roll(3500);
      rustle(Math.min(1, 0.55 + speed * 0.12));
    },
    roll(ms) {
      if (!ready() || !LORE_TAPE) return;
      if (!tape) startTape();
      fadeTape(LORE_TAPE, 0.25);
      clearTimeout(quiet);
      quiet = setTimeout(stopTape, ms);
    },
    stop() { if (ctx) stopTape(0.05); },
    shutter() { if (ready()) { shutter(ctx.currentTime + 0.01); this.roll(6000); } },
    wind() { if (ready()) wind(ctx.currentTime + 0.05); },
    tap() { if (ready()) strokes.ke(ctx.currentTime + 0.01); },
    // Glass bangles
    jingle() {
      if (!ready()) return;
      for (let i = 0; i < 9; i++) {
        const at = ctx.currentTime + 0.24 + i * 0.038 + Math.random() * 0.03;
        const p = 2500 + Math.random() * 2600;
        tone(p, p, 0.07, 0.24, at, 0.01);
        tone(p * 2.32, p * 2.32, 0.03, 0.12, at, 0.01);
      }
    },
  };
})();

(() => {
  const section = document.getElementById('lore');
  const wall = section.querySelector('.wall');
  const track = section.querySelector('.wall-track');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  const START = 3; // how many are up when the page opens
  const STRIDE = 3; // how far the wall moves in one frame
  const SCROLL = 40; // pixels of scrolling for each frame
  const END = LORE[LORE.length - 1].x;
  const FRAMES = Math.ceil(END / STRIDE);

  /* ---- build the pieces ---- */
  const make = (tag, className, parent) => { const el = document.createElement(tag); el.className = className; parent.append(el); return el; };
  const scraps = LORE.map((item, i) => {
    const el = make('button', 'scrap', track);
    el.type = 'button';
    el.setAttribute('aria-expanded', 'false');
    const float = make('span', 'float', el);
    const img = make('img', 'shot', float);
    img.loading = 'lazy';
    img.decoding = 'async';
    img.alt = item.alt;
    img.src = `images/lore/${item.photo}`;
    item.stickers.slice(0, 2).forEach((name, n) => {
      const st = make('img', `sticker sticker-${n + 1}`, float);
      st.alt = '';
      st.loading = 'lazy';
      st.src = `images/lore/stickers/${name}.webp`;
    });
    if (item.caption) make('span', `sticker plate plate-${item.plate}`, float).append(Object.assign(document.createElement('span'), { textContent: item.caption }));
    // It lands on the right-hand side, then travels across as you keep scrolling.
    return { ...item, el, frame: i < START ? -99 : Math.round((item.x - 28) / STRIDE) };
  });

  /* ---- one frame of the film ---- */
  // The same frame always wobbles the same way, like a real strip of film.
  const wobble = (a, b) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return (n - Math.floor(n)) * 2 - 1; };
  let unit = 7;
  let frame = 0;
  let up = null; // the photo that is floating

  function draw() {
    const still = calm.matches;
    const move = still ? 0 : Math.min(frame * STRIDE, END) * unit;
    const shake = still || !frame ? 0 : 1;
    track.style.transform = `translate(${(-move + wobble(frame, 1) * 1.5 * shake).toFixed(1)}px, ${(wobble(frame, 2) * 2 * shake).toFixed(1)}px)`;
    scraps.forEach((s, i) => {
      if (s === up) return;
      const age = still ? 99 : frame - s.frame;
      s.el.style.visibility = age < 0 ? 'hidden' : 'visible';
      if (age < 0) return;
      // Slapped down over three frames, then nudged a little for the next few.
      const [scale, turn, lift] = [[1.2, 8, -7], [1.07, -3, -2]][age] || [1, 0, 0];
      const nudge = age > 1 && age < 9 && !still ? wobble(frame, i + 3) * 0.7 : 0;
      s.el.style.transform = `translate(-50%, -50%) translateY(${lift * unit}px) rotate(${(s.tilt + turn + nudge).toFixed(2)}deg) scale(${scale})`;
    });
  }

  /* ---- floating a photo up ---- */
  function float() {
    const w = wall.getBoundingClientRect();
    const t = track.getBoundingClientRect();
    const tall = Math.min(w.height * 0.8, (w.width * 0.78) / up.shape);
    const dx = w.left + w.width / 2 - (t.left + up.x * unit);
    const dy = w.top + w.height * 0.47 - (t.top + t.height * up.top);
    up.el.style.transform = `translate(-50%, -50%) translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) rotate(-1.5deg) scale(${(tall / (up.size * unit)).toFixed(3)})`;
  }
  function lift(s) {
    if (up) drop(false);
    up = s;
    clearTimeout(s.timer);
    s.el.classList.remove('down');
    s.el.classList.add('up');
    s.el.setAttribute('aria-expanded', 'true');
    wall.classList.add('has-up');
    s.el.offsetWidth; // so the move is animated
    float();
    loreSound.shutter();
    loreSound.jingle(); // just after the shutter
  }
  function drop(sound = true) {
    if (!up) return;
    const s = up;
    up = null;
    s.el.classList.remove('up');
    s.el.classList.add('down'); // stays on top while it settles back
    s.el.setAttribute('aria-expanded', 'false');
    wall.classList.remove('has-up');
    s.timer = setTimeout(() => s.el.classList.remove('down'), 420);
    draw();
    if (sound) loreSound.wind();
  }
  wall.addEventListener('click', (e) => {
    const s = scraps.find(({ el }) => el.contains(e.target));
    if (s && s !== up) lift(s); else drop();
  });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') drop(); });

  /* ---- playing it as you scroll ---- */
  const target = () => Math.max(0, Math.min(FRAMES, Math.round(-section.getBoundingClientRect().top / SCROLL)));
  let playing = false;
  function play() {
    const gap = target() - frame;
    if (section.hidden || !gap) { playing = false; return; }
    // Never faster than the film's frame rate; big scrolls skip ahead a few frames at a time.
    const before = frame;
    frame += Math.sign(gap) * Math.max(1, Math.round(Math.abs(gap) * 0.3));
    draw();
    loreSound.moving(Math.abs(frame - before));
    // Each photo that has just hit the wall is the next beat; peeling one off is a soft tap.
    const hits = scraps.map((s, i) => i).filter((i) => scraps[i].frame > 0 && before < scraps[i].frame + 1 && frame >= scraps[i].frame + 1);
    hits.slice(-3).forEach((i, n) => loreSound.land(i - START, n * 0.075));
    if (scraps.some((s) => s.frame > 0 && before >= s.frame && frame < s.frame)) loreSound.tap();
    setTimeout(play, 1000 / LORE_FPS);
  }
  function wake() {
    if (section.hidden) { drop(false); return; }
    if (up) { if (Math.abs(target() - frame) < 2) return; drop(); } // scrolling on puts it back
    if (playing || calm.matches) return;
    playing = true;
    play();
  }

  let opened = false;
  function layout() {
    const w = wall.clientWidth;
    const h = wall.clientHeight;
    if (!w) { drop(false); loreSound.stop(); return; }
    if (!opened) { opened = true; track.querySelectorAll('img').forEach((img) => { img.loading = 'eager'; }); }
    unit = Math.min(h, w * 1.2) / 100;
    section.classList.toggle('still', calm.matches);
    section.style.setProperty('--length', `${h + FRAMES * SCROLL}px`);
    track.style.left = calm.matches ? `${78 * unit}px` : '';
    track.style.width = calm.matches ? `${(END + 60) * unit}px` : '';
    // On tall screens the photos spread further up and down.
    const spread = 1 + Math.max(0, h / (100 * unit) - 1) * 2;
    scraps.forEach((s) => {
      const width = s.size * s.shape * unit;
      s.top = 0.5 + (s.y - 0.5) * spread;
      Object.assign(s.el.style, { width: `${width}px`, height: `${s.size * unit}px`, left: `${s.x * unit}px`, top: `${s.top * 100}%`, fontSize: `${width / 20}px` });
    });
    draw();
    if (up) float();
    wake();
  }

  new ResizeObserver(layout).observe(wall);
  addEventListener('scroll', wake, { passive: true });
  calm.addEventListener('change', layout);
})();
