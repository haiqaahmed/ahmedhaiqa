// "Leave your mark": type a name, see it in Urdu, trace it with a reed pen, hang it in the gallery.
// The ink only shows inside the letters, so any tracing comes out neat.
(() => {
  const root = document.getElementById('mark');
  const $ = (s) => root.querySelector(s);
  const form = $('form'), field = $('#mark-name'), studio = $('.studio'), sheet = $('.sheet');
  const guide = $('.guide'), ink = $('.ink'), qalam = $('.qalam'), wall = $('.gallery');
  const card = $('.card'), hint = $('.hint'), startDot = $('.start');
  const undo = $('.undo'), clear = $('.clear'), watch = $('.watch'), other = $('.other'), hang = $('.hang');
  const W = 1000, H = 460;            // the sheet's own units; it is scaled to fit the screen
  const CELL = 5;                     // size of the squares used to work out how much is traced
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const FONT = '"Noto Nastaliq Urdu"';

  // Only for trying it out: remove once real visitors have signed.
  const EXAMPLES = [['Noor', 'نور', '#009c98'], ['Emma', 'ایما', '#8b293e'], ['Bilal', 'بلال', '#16465f']];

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
    size = write(setUp(guide, W, H), urdu, '#e2d3bc');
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
    $('.studio-name').textContent = name;
    other.hidden = spellings.length < 2;
    $('.letters').replaceChildren(...urduLetters(urdu).map(([letter, called, sound]) => {
      const li = document.createElement('li');
      li.innerHTML = '<b lang="ur"></b><span></span><small></small>';
      li.children[0].textContent = letter; li.children[1].textContent = called; li.children[2].textContent = sound;
      return li;
    }));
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
  $('.truck-button').addEventListener('click', () => { $('.mark-thanks').textContent = ''; card.showModal(); if (!form.hidden) field.focus(); });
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

  function frame(mark) {
    const li = document.createElement('li');
    li.className = 'framed';
    li.style.setProperty('--ink', mark.colour);
    li.innerHTML = '<div class="mount"><img src="images/mark/mehndi-small.webp" alt=""><img src="images/mark/mehndi-small.webp" alt=""><canvas role="img"></canvas></div><p><span></span></p>';
    const canvas = li.querySelector('canvas');
    canvas.setAttribute('aria-label', `${mark.name} in Urdu: ${mark.urdu}`);
    li.querySelector('span').textContent = mark.name;
    if (mark.example) li.querySelector('p').insertAdjacentHTML('beforeend', '<small>Example</small>');
    let playing = 0;
    const draw = (portion = 1) => {
      const ctx = setUp(canvas, W, H);
      if (portion >= 1) { write(ctx, mark.urdu, mark.colour); return; }
      if (mark.example) { ctx.beginPath(); ctx.rect(W * (1 - portion), 0, W, H); ctx.clip(); write(ctx, mark.urdu, mark.colour); return; }
      let left = mark.strokes.reduce((n, s) => n + s.length, 0) * portion;
      inked(ctx, mark.urdu, mark.colour, () => mark.strokes.forEach((s) => { if (left > 0) sweep(ctx, s, mark.brush || 26, left); left -= s.length; }));
    };
    // It writes itself again when you point at it
    li.replay = () => {
      if (still.matches || playing) return;
      const start = performance.now();
      const step = (now) => { const t = Math.max(0, Math.min(1, (now - start) / 1600)); draw(t); playing = t < 1 ? requestAnimationFrame(step) : 0; };
      playing = requestAnimationFrame(step);
    };
    li.addEventListener('pointerenter', () => li.replay());
    li.draw = draw;
    return li;
  }

  async function fill() {
    const marks = [...await store.all(), ...EXAMPLES.map(([n, u, c]) => ({ name: n, urdu: u, colour: c, example: true }))];
    await document.fonts.load(`500 200px ${FONT}`, 'نور').catch(() => {});
    wall.replaceChildren(...marks.map(frame));
    [...wall.children].forEach((li) => li.draw());
    $('.gallery-empty').hidden = marks.length > 0;
  }

  hang.addEventListener('click', async () => {
    hang.disabled = true;
    const mark = { name, urdu, colour, brush: Math.round(brush()), strokes };
    stopShow();
    card.close();
    askName();
    await store.add(mark);
    const li = frame(mark);
    wall.prepend(li);
    li.draw(0);
    $('.gallery-empty').hidden = true;
    form.reset();
    $('.mark-thanks').textContent = `Shukriya, ${name}! That’s “thank you” in Urdu.`;
    li.scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth', block: 'center' });
    if (still.matches) li.draw(); else { li.classList.add('new'); setTimeout(li.replay, 700); }
    strokes = []; done = false;
  });

  /* Draw when the section is opened, and again when its size changes */
  let width = 0;
  new ResizeObserver(() => {
    const now = root.clientWidth;
    if (!now || now === width) return;
    const first = !width;
    width = now;
    if (first) fill(); else [...wall.children].forEach((li) => li.draw());
    if (!studio.hidden) { stopShow(); paintGuide(); paint(true); restPen(); }
  }).observe(root);
})();
