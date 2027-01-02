// "Leave your mark": a wall of names that carries on in every direction. The button in the middle
// opens a card where you type a name, see it in Urdu, trace it with a reed pen, and hang it on the wall.
// The ink only shows inside the letters, so any tracing comes out neat.
(() => {
  const root = document.getElementById('mark');
  const $ = (s) => root.querySelector(s);
  const form = $('form'), field = $('#mark-name'), studio = $('.studio'), sheet = $('.sheet');
  const guide = $('.guide'), ink = $('.ink'), qalam = $('.qalam'), wall = $('.names'), lead = $('.lead');
  const card = $('.card'), hint = $('.hint'), startDot = $('.start');
  const undo = $('.undo'), clear = $('.clear'), watch = $('.watch'), other = $('.other'), hang = $('.hang');
  const W = 1000, H = 460;            // the sheet's own units; it is scaled to fit the screen
  const CELL = 5;                     // size of the squares used to work out how much is traced
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const FONT = '"Noto Nastaliq Urdu"';

  // Only for trying it out: remove once real visitors have signed.
  const EXAMPLES = 'Noor Emma Sarah Haiqa Bilal Zara Daniel Ayesha Priya Omar Grace Mina Maya Ibrahim Sofia Zain Olivia Fatima Ryan Mahnoor Lucas Hira Chloe Yusuf'.split(' ');
  const COLOURS = ['#009c98', '#8b293e', '#16465f', '#ed1675', '#568e35', '#b96d7d'];

  let name = '', urdu = '', spellings = [], size = 200, colour = '#ed1675', strokes = [], live = null, demo = 0;
  let path = [], letters = null, traced = null, inkCells = 0, done = false;

  /* Ink: a wide brush that follows the hand, kept inside the letters */
  const brush = () => size * 0.13;
  function sweep(ctx, points, width, upTo = Infinity) {
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.lineWidth = width * 2;
    ctx.beginPath();
    ctx.moveTo(points[0], points[1]);
    ctx.lineTo(points[0] + 0.1, points[1]);
    for (let i = 2; i < points.length && i < upTo; i += 2) ctx.lineTo(points[i], points[i + 1]);
    ctx.stroke();
  }
  function inked(ctx, text, fill, draw) {
    ctx.clearRect(0, 0, W, H);
    ctx.strokeStyle = '#000';
    draw();
    ctx.globalCompositeOperation = 'source-in';
    write(ctx, text, fill);
    ctx.globalCompositeOperation = 'source-over';
  }

  function setUp(canvas, width, height) {
    const scale = Math.min(devicePixelRatio || 1, 2) * (canvas.clientWidth || 300) / width;
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    const ctx = canvas.getContext('2d');
    ctx.scale(canvas.width / width, canvas.height / height);
    return ctx;
  }

  // Writes Urdu in the middle of the sheet, as large as fits
  function write(ctx, text, fill) {
    ctx.direction = 'rtl';
    ctx.textAlign = 'center';
    ctx.fillStyle = fill;
    ctx.font = `500 200px ${FONT}`;
    const box = (m) => [m.actualBoundingBoxLeft + m.actualBoundingBoxRight, m.actualBoundingBoxAscent + m.actualBoundingBoxDescent];
    const [w, h] = box(ctx.measureText(text));
    const px = 200 * Math.min((W - 170) / w, (H - 110) / h, 1.9);
    ctx.font = `500 ${px}px ${FONT}`;
    const m = ctx.measureText(text);
    ctx.fillText(text, W / 2 + (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2, H / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
    return px;
  }

  let inkCtx = null;
  function paint(resize) {
    if (resize || !inkCtx) inkCtx = setUp(ink, W, H);
    if (done) { inkCtx.clearRect(0, 0, W, H); write(inkCtx, urdu, colour); }
    else inked(inkCtx, urdu, colour, () => { strokes.forEach((s) => sweep(inkCtx, s, brush())); if (live) sweep(inkCtx, live, brush()); });
    sheet.classList.toggle('done', done);
    undo.disabled = clear.disabled = hang.disabled = !strokes.length;
    startDot.hidden = !!(strokes.length || live || demo);
  }

  function paintGuide() {
    size = write(setUp(guide, W, H), urdu, '#e0ddd5');
    // Read the letters back, to know where the ink goes and the way the pen should travel
    const probe = document.createElement('canvas');
    probe.width = W; probe.height = H;
    const p = probe.getContext('2d', { willReadFrequently: true });
    write(p, urdu, '#000');
    const data = p.getImageData(0, 0, W, H).data;
    const on = (x, y) => data[(y * W + x) * 4 + 3] > 90;
    const cols = W / CELL, rows = H / CELL;
    letters = new Uint8Array(cols * rows);
    inkCells = 0;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (on(c * CELL + 2, r * CELL + 2)) { letters[r * cols + c] = 1; inkCells++; }
    path = [];
    let y = null;
    for (let x = W - 1; x >= 0; x -= 3) {
      const runs = [];
      for (let r = 0, from = -1; r <= H; r++) {
        const ink = r < H && on(x, r);
        if (ink && from < 0) from = r;
        if (!ink && from >= 0) { if (r - from > 3) runs.push((from + r) / 2); from = -1; }
      }
      if (!runs.length) continue;
      const near = y === null ? runs[0] : runs.reduce((a, b) => (Math.abs(b - y) < Math.abs(a - y) ? b : a));
      y = y === null ? near : y + (near - y) * 0.3;
      path.push([x, y]);
    }
    const [sx, sy] = path[Math.min(4, path.length - 1)] || [W / 2, H / 2];
    startDot.style.left = `${sx / W * 100}%`;
    startDot.style.top = `${sy / H * 100}%`;
  }

  // Pulls the pen gently onto the nearest letter
  function nearest(x, y) {
    const cols = W / CELL, rows = H / CELL, cx = Math.floor(x / CELL), cy = Math.floor(y / CELL), reach = 14;
    let best = null, least = reach * reach;
    for (let r = Math.max(0, cy - reach); r <= Math.min(rows - 1, cy + reach); r++) {
      for (let c = Math.max(0, cx - reach); c <= Math.min(cols - 1, cx + reach); c++) {
        const d = (r - cy) ** 2 + (c - cx) ** 2;
        if (d < least && letters[r * cols + c]) { least = d; best = [c * CELL + 2, r * CELL + 2]; }
      }
    }
    return best ? [x + (best[0] - x) * 0.8, y + (best[1] - y) * 0.8] : [x, y];
  }

  // How much of the name has ink on it, from 0 to 1
  function progress() {
    const cols = W / CELL, rows = H / CELL, reach = Math.ceil(brush() / CELL), limit = (brush() / CELL) ** 2;
    traced = new Uint8Array(cols * rows);
    let count = 0;
    strokes.forEach((s) => {
      for (let i = 0; i < s.length; i += 2) {
        const cx = s[i] / CELL, cy = s[i + 1] / CELL;
        for (let r = Math.max(0, Math.floor(cy - reach)); r < Math.min(rows, cy + reach + 1); r++) {
          for (let c = Math.max(0, Math.floor(cx - reach)); c < Math.min(cols, cx + reach + 1); c++) {
            const k = r * cols + c;
            if (letters[k] && !traced[k] && (r - cy) ** 2 + (c - cx) ** 2 <= limit) { traced[k] = 1; count++; }
          }
        }
      }
    });
    return count / inkCells;
  }

  const HINT = 'Start at the dot on the right and follow the letters. The ink stays inside them, so it doesn’t have to be neat.';
  function finish() {
    done = true;
    paint();
    if (!still.matches) ink.animate([{ filter: 'brightness(1.5)', transform: 'scale(1.015)' }, { filter: 'none', transform: 'none' }], { duration: 500, easing: 'ease-out' });
    hint.textContent = `Beautiful! That’s ${name} in Urdu.`;
  }

  function movePen(x, y, lean = 0) {
    const k = sheet.clientWidth / W;
    qalam.style.transform = `translate(${x * k}px, ${y * k}px) rotate(${lean}deg)`;
  }
  const restPen = () => { qalam.classList.remove('writing'); const [x, y] = path[Math.min(4, path.length - 1)] || [W * 0.8, H / 2]; movePen(x + 34, y - 26, 6); };

  /* The pen writes the name once, right to left, to show how it goes */
  function show() {
    stopShow();
    if (still.matches) return;
    if (!path.length) return;
    startDot.hidden = true;
    const ctx = inkCtx;
    const ms = 1500 + path.length * 7, start = performance.now();
    qalam.classList.add('writing');
    const step = (now) => {
      const t = Math.max(0, Math.min(1, (now - start) / ms));
      const [x, py] = path[Math.min(path.length - 1, Math.floor(t * path.length))];
      ctx.clearRect(0, 0, W, H);
      ctx.save(); ctx.beginPath(); ctx.rect(x, 0, W - x, H); ctx.clip();
      write(ctx, urdu, colour);
      ctx.restore();
      movePen(x, py, Math.sin(now / 90) * 3);
      if (t < 1) demo = requestAnimationFrame(step);
      else demo = setTimeout(() => { ink.animate([{ opacity: 1 }, { opacity: 0 }], 500).onfinish = () => { if (demo) { demo = 0; restPen(); paint(); } }; }, 700);
    };
    demo = requestAnimationFrame(step);
  }
  function stopShow() {
    cancelAnimationFrame(demo); clearTimeout(demo); demo = 0;
    ink.getAnimations().forEach((a) => a.cancel());
    paint();
  }

  /* Tracing */
  const at = (e) => { const r = sheet.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
  let lean = 0;
  sheet.addEventListener('pointerdown', (e) => {
    if (e.button || live) return;
    e.preventDefault();
    if (done) return;
    stopShow();
    sheet.setPointerCapture(e.pointerId);
    live = nearest(...at(e)).map(Math.round);
    live.id = e.pointerId;
    qalam.classList.add('writing');
    movePen(live[0], live[1], lean);
    paint();
  });
  sheet.addEventListener('pointermove', (e) => {
    if (demo) return;
    let [x, y] = at(e);
    if (live && e.pointerId === live.id) [x, y] = nearest(x, y);
    lean += (Math.max(-16, Math.min(16, e.movementX * 1.4)) - lean) * 0.2;
    movePen(x, y, lean);
    if (!live || e.pointerId !== live.id) return;
    const list = e.getCoalescedEvents?.();
    let moved = false;
    (list?.length ? list : [e]).forEach((step) => {
      const p = nearest(...at(step)), n = live.length;
      if (Math.hypot(p[0] - live[n - 2], p[1] - live[n - 1]) < 7) return;
      live.push(Math.round(p[0]), Math.round(p[1]));
      moved = true;
    });
    if (moved && !live.waiting) { live.waiting = true; requestAnimationFrame(() => { if (live) { live.waiting = false; paint(); } }); }
  });
  const lift = (e) => {
    if (!live || e.pointerId !== live.id) return;
    strokes.push([...live]);
    live = null;
    qalam.classList.remove('writing');
    if (progress() > 0.88) finish(); else paint();
  };
  sheet.addEventListener('pointerup', lift);
  sheet.addEventListener('pointercancel', lift);
  sheet.addEventListener('pointerleave', () => { if (!live && !demo) restPen(); });

  /* Buttons */
  async function begin(text) {
    urdu = text;
    strokes = []; done = false;
    hint.textContent = HINT;
    await document.fonts.load(`500 200px ${FONT}`, urdu).catch(() => {});
    form.hidden = true;
    studio.hidden = false;
    other.hidden = spellings.length < 2;
    paintGuide(); paint(true); restPen(); show();
  }
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    name = field.value.trim().replace(/\s+/g, ' ');
    spellings = spellInUrdu(name);
    $('.mark-note').textContent = spellings.length ? '' : 'Type your name in letters to see it in Urdu.';
    if (!spellings.length) return field.focus();
    field.blur(); // puts the phone keyboard away
    begin(spellings[0]);
  });
  other.addEventListener('click', () => begin(spellings[(spellings.indexOf(urdu) + 1) % spellings.length]));
  watch.addEventListener('click', () => { if (done) { strokes = []; done = false; hint.textContent = HINT; } show(); });
  undo.addEventListener('click', () => { stopShow(); done = false; hint.textContent = HINT; strokes.pop(); paint(); });
  clear.addEventListener('click', () => { stopShow(); done = false; hint.textContent = HINT; strokes = []; paint(); restPen(); });
  const askName = () => { stopShow(); studio.hidden = true; form.hidden = false; };
  $('.rename').addEventListener('click', () => { askName(); field.focus(); field.select(); });

  /* The card */
  $('.sign').addEventListener('click', () => { halt(); $('.next-number').textContent = number(marks.length); card.showModal(); if (!form.hidden) field.focus(); });
  const shut = () => { card.classList.add('leaving'); setTimeout(() => { card.classList.remove('leaving'); card.close(); }, still.matches ? 0 : 200); };
  $('.card-close').addEventListener('click', shut);
  card.addEventListener('cancel', (e) => { e.preventDefault(); shut(); });
  card.addEventListener('close', stopShow);
  root.querySelectorAll('.inks input').forEach((i) => i.addEventListener('change', () => { colour = i.value; sheet.style.setProperty('--ink', colour); if (!demo) paint(); }));

  /* The gallery */
  const store = {
    // For now each visitor's names are kept in their own browser.
    async all() { try { return JSON.parse(localStorage.getItem('marks') || '[]'); } catch { return []; } },
    async add(mark) { const list = await this.all(); try { localStorage.setItem('marks', JSON.stringify([mark, ...list].slice(0, 60))); } catch { /* private window */ } },
  };

  const number = (i) => `No. ${String(i + 1).padStart(3, '0')}`;
  let marks = [];                     // oldest first, which is also their number
  let cardW = 280, cardH = 148, gap = 20; // gap: the least space between two cards
  const FULL = 0.5;                   // how crowded the wall is; much above .52 and the cards won't fit
  let spots = [], blockW = 1, blockH = 1;
  let x = 0, y = 0, vx = 0, vy = 0, frameId = 0;
  const tiles = new Map();            // only the cards in view exist

  // Scatters every name once over a block of wall, at random, with no two cards touching.
  // The block's edges match up, so it repeats in every direction and the wall never ends.
  function scatter() {
    const n = marks.length, count = n * Math.ceil(20 / n), w = cardW + gap, h = cardH + gap;
    let seed = 7 + n * 13;
    const random = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    for (let area = count * w * h / FULL; ; area *= 1.04) {
      blockW = Math.round(Math.max(w * 2, Math.sqrt(area * 1.35))); blockH = Math.round(area / blockW);
      const apart = (a, b, size) => { const d = Math.abs(a - b); return Math.min(d, size - d); };
      spots = [];
      for (let i = 0; i < count; i++) {
        let found = null;
        for (let t = 0; t < 1500 && !found; t++) {
          const sx = random() * blockW, sy = random() * blockH;
          const clear = spots.every((s) => {
            const dx = apart(s.x, sx, blockW), dy = apart(s.y, sy, blockH);
            if (dx < w && dy < h) return false;
            return s.i !== i % n || t > 700 || Math.hypot(dx, dy) > w * 1.6; // copies of a name keep their distance
          });
          if (clear) found = { x: sx, y: sy, i: i % n };
        }
        if (!found) break;
        spots.push(found);
      }
      if (spots.length === count) return;
    }
  }

  function paintMark(canvas, mark, portion = 1) {
    const ctx = setUp(canvas, W, H);
    if (portion >= 1) { write(ctx, mark.urdu, mark.colour); return; }
    if (mark.example) { ctx.beginPath(); ctx.rect(W * (1 - portion), 0, W, H); ctx.clip(); write(ctx, mark.urdu, mark.colour); return; }
    let left = mark.strokes.reduce((n, s) => n + s.length, 0) * portion;
    inked(ctx, mark.urdu, mark.colour, () => mark.strokes.forEach((s) => { if (left > 0) sweep(ctx, s, mark.brush || 26, left); left -= s.length; }));
  }

  function makeTile(i) {
    const mark = marks[i];
    const tile = document.createElement('div');
    tile.className = 'tile';
    tile.setAttribute('aria-hidden', 'true'); // the same names are in a plain list for screen readers
    tile.innerHTML = '<p class="number"></p><canvas></canvas><p class="english"><span></span></p>';
    tile.firstChild.textContent = number(i);
    tile.querySelector('span').textContent = mark.name;
    if (mark.example) tile.lastChild.insertAdjacentHTML('beforeend', '<small>Example</small>');
    wall.append(tile);
    const canvas = tile.querySelector('canvas');
    // Each name is drawn once and copied onto its other cards
    if (!mark.picture) { mark.picture = document.createElement('canvas'); paintMark(canvas, mark); mark.picture.width = canvas.width; mark.picture.height = canvas.height; mark.picture.getContext('2d').drawImage(canvas, 0, 0); }
    else { canvas.width = mark.picture.width; canvas.height = mark.picture.height; canvas.getContext('2d').drawImage(mark.picture, 0, 0); }
    let playing = 0;
    // The name writes itself again when you point at it
    tile.replay = () => {
      if (still.matches || playing) return;
      const start = performance.now();
      const next = (now) => { const t = Math.max(0, Math.min(1, (now - start) / 1400)); paintMark(canvas, mark, t); playing = t < 1 && tile.isConnected ? requestAnimationFrame(next) : 0; };
      playing = requestAnimationFrame(next);
    };
    tile.blank = () => paintMark(canvas, mark, 0);
    tile.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && !drag && !vx && !vy) tile.replay(); });
    return tile;
  }

  function place() {
    if (!marks.length) return;
    const seen = new Set(), width = wall.clientWidth, height = wall.clientHeight;
    for (let by = Math.floor((-cardH - y) / blockH) - 1; by * blockH + y < height; by++) {
      for (let bx = Math.floor((-cardW - x) / blockW) - 1; bx * blockW + x < width; bx++) {
        spots.forEach((s, k) => {
          const left = s.x + bx * blockW + x, top = s.y + by * blockH + y;
          if (left < -cardW - 40 || top < -cardH - 40 || left > width + 40 || top > height + 40) return;
          const key = `${k},${bx},${by}`;
          seen.add(key);
          if (!tiles.has(key)) tiles.set(key, makeTile(s.i));
          tiles.get(key).style.transform = `translate3d(${Math.round(left)}px, ${Math.round(top)}px, 0)`;
        });
      }
    }
    tiles.forEach((tile, key) => { if (!seen.has(key)) { tile.remove(); tiles.delete(key); } });
  }

  /* Moving around the wall */
  let drag = null;
  function halt() { cancelAnimationFrame(frameId); frameId = 0; vx = vy = 0; }
  function glide() {
    const fast = Math.min(1, 2.5 / Math.hypot(vx, vy)); // a hard flick still lands a few cards away
    vx *= fast; vy *= fast;
    let last = performance.now();
    const next = (now) => {
      const dt = Math.min(40, now - last); last = now;
      x += vx * dt; y += vy * dt;
      const slow = Math.exp(-dt / 320);
      vx *= slow; vy *= slow;
      place();
      if (Math.hypot(vx, vy) > 0.02) frameId = requestAnimationFrame(next); else halt();
    };
    frameId = requestAnimationFrame(next);
  }
  function travel(tx, ty, then) {
    halt();
    if (still.matches) { x = tx; y = ty; place(); then(); return; }
    const fx = x, fy = y, start = performance.now();
    const next = (now) => {
      const t = Math.max(0, Math.min(1, (now - start) / 900)), e = 1 - (1 - t) ** 3;
      x = fx + (tx - fx) * e; y = fy + (ty - fy) * e;
      place();
      if (t < 1) frameId = requestAnimationFrame(next); else { halt(); then(); }
    };
    frameId = requestAnimationFrame(next);
  }
  const named = () => wall.querySelector('.named');
  wall.addEventListener('pointerdown', (e) => {
    if (e.button || drag) return;
    halt();
    drag = { id: e.pointerId, px: e.clientX, py: e.clientY, moved: false, at: performance.now(), tile: e.target.closest('.tile') };
  });
  addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.px, dy = e.clientY - drag.py;
    if (!drag.moved) {
      if (Math.hypot(dx, dy) < 5) return;
      drag.moved = true;
      wall.classList.add('dragging');
      wall.setPointerCapture(e.pointerId);
      named()?.classList.remove('named');
    }
    const now = performance.now(), dt = Math.max(1, now - drag.at);
    x += dx; y += dy;
    vx = vx * 0.6 + (dx / dt) * 0.4; vy = vy * 0.6 + (dy / dt) * 0.4;
    Object.assign(drag, { px: e.clientX, py: e.clientY, at: now });
    place();
  });
  const release = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const { moved, at, tile } = drag;
    drag = null;
    wall.classList.remove('dragging');
    if (moved) { if (performance.now() - at > 80 || still.matches) halt(); else glide(); return; }
    halt();
    // A tap shows the English name, for screens you can't hover on
    if (e.type === 'pointerup' && e.pointerType !== 'mouse' && tile) {
      const on = tile.classList.contains('named');
      named()?.classList.remove('named');
      if (!on) { tile.classList.add('named'); tile.replay(); }
    }
  };
  addEventListener('pointerup', release);
  addEventListener('pointercancel', release);
  root.addEventListener('wheel', (e) => {
    if (e.ctrlKey || card.open) return; // pinching still zooms the page
    e.preventDefault();
    halt();
    const unit = e.deltaMode === 1 ? 24 : 1;
    const [dx, dy] = e.shiftKey && !e.deltaX ? [e.deltaY, 0] : [e.deltaX, e.deltaY];
    x -= dx * unit; y -= dy * unit;
    place();
  }, { passive: false });
  wall.addEventListener('keydown', (e) => {
    const way = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (!way) return;
    e.preventDefault();
    halt();
    x += way[0] * cardW / 2; y += way[1] * cardH;
    place();
  });

  function rebuild() {
    tiles.forEach((tile) => tile.remove());
    tiles.clear();
    scatter();
    $('.name-list').replaceChildren(...marks.map((m) => { const li = document.createElement('li'); li.textContent = m.name; return li; }));
    place();
  }
  function measure() {
    const small = innerWidth <= 760;
    [cardW, cardH, gap] = small ? [184, 108, 14] : [280, 148, 20];
    root.style.setProperty('--w', `${cardW}px`);
    root.style.setProperty('--h', `${cardH}px`);
    root.style.setProperty('--tall', `${Math.max(420, innerHeight - (small ? root.getBoundingClientRect().top + scrollY : 0))}px`);
  }

  async function fill() {
    await document.fonts.load(`500 200px ${FONT}`, 'نور').catch(() => {});
    const signed = (await store.all()).reverse();
    marks = [...EXAMPLES.map((n, i) => ({ name: n, urdu: spellInUrdu(n)[0], colour: COLOURS[i % COLOURS.length], example: true })), ...signed];
    x = y = 0;
    rebuild();
  }

  hang.addEventListener('click', async () => {
    hang.disabled = true;
    const mark = { name, urdu, colour, brush: Math.round(brush()), strokes };
    stopShow();
    card.close();
    askName();
    await store.add(mark);
    marks.push(mark);
    rebuild();
    form.reset();
    lead.textContent = `Shukriya, ${name}! That’s “thank you” in Urdu.`;
    strokes = []; done = false;
    // Bring the new card to just above the middle, then let it write itself
    const middle = $('.middle');
    const wantX = (wall.clientWidth - cardW) / 2, wantY = Math.max(12, middle.offsetTop - middle.offsetHeight / 2 - cardH - 30);
    let best = null;
    spots.forEach((s, k) => {
      if (s.i !== marks.length - 1) return;
      const bx = Math.round((wantX - x - s.x) / blockW), by = Math.round((wantY - y - s.y) / blockH);
      const sx = s.x + bx * blockW, sy = s.y + by * blockH, far = Math.hypot(sx + x - wantX, sy + y - wantY);
      if (!best || far < best.far) best = { key: `${k},${bx},${by}`, sx, sy, far };
    });
    if (!best) return;
    const find = () => tiles.get(best.key);
    travel(wantX - best.sx, wantY - best.sy, () => { named()?.classList.remove('named'); find()?.classList.add('named'); find()?.replay(); });
  });

  /* Draw when the section is opened, and again when the window changes size */
  let width = 0;
  function resized() {
    if (!root.clientWidth) return;
    measure();
    const now = root.clientWidth;
    if (!width) fill();
    else if (now !== width) { marks.forEach((m) => { m.picture = null; }); rebuild(); if (!studio.hidden) { stopShow(); paintGuide(); paint(true); restPen(); } }
    else place();
    width = now;
  }
  new ResizeObserver(resized).observe(root);
  addEventListener('resize', resized);
})();
