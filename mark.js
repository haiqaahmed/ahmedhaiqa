// "Leave your mark": type a name, see it in Urdu, trace it with a reed pen, hang it in the gallery.
(() => {
  const root = document.getElementById('mark');
  const $ = (s) => root.querySelector(s);
  const form = $('form'), field = $('#mark-name'), studio = $('.studio'), sheet = $('.sheet');
  const guide = $('.guide'), ink = $('.ink'), qalam = $('.qalam'), wall = $('.gallery');
  const undo = $('.undo'), clear = $('.clear'), watch = $('.watch'), other = $('.other'), hang = $('.hang');
  const W = 1000, H = 460;            // the sheet's own units; it is scaled to fit the screen
  const NIB = 1.16;                   // the angle of the pen's edge, in radians
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const FONT = '"Noto Nastaliq Urdu"';

  // Only for trying it out: remove once real visitors have signed.
  const EXAMPLES = [['Noor', 'نور', '#009c98'], ['Emma', 'ایما', '#8b293e'], ['Bilal', 'بلال', '#16465f']];

  let name = '', urdu = '', spellings = [], size = 200, colour = '#ed1675', strokes = [], live = null, demo = 0;

  /* The pen: a flat edge held at an angle, so lines swell and thin like real calligraphy */
  function drawStroke(ctx, points, nib, upTo = Infinity) {
    const dx = Math.cos(NIB) * nib / 2, dy = Math.sin(NIB) * nib / 2;
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(1.5, nib * 0.12);
    if (points.length === 2) { // a tap makes the diamond dot, the nuqta
      const [x, y] = points, s = nib * 0.62;
      ctx.beginPath(); ctx.moveTo(x, y - s); ctx.lineTo(x + s * 0.86, y); ctx.lineTo(x, y + s); ctx.lineTo(x - s * 0.86, y); ctx.closePath(); ctx.fill();
      return;
    }
    for (let i = 2; i < points.length && i < upTo; i += 2) {
      const [ax, ay, bx, by] = points.slice(i - 2, i + 2);
      ctx.beginPath();
      ctx.moveTo(ax - dx, ay - dy); ctx.lineTo(bx - dx, by - dy); ctx.lineTo(bx + dx, by + dy); ctx.lineTo(ax + dx, ay + dy);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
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

  const nib = () => size * 0.088;

  function paint() {
    const ctx = setUp(ink, W, H);
    ctx.fillStyle = ctx.strokeStyle = colour;
    strokes.forEach((s) => drawStroke(ctx, s, nib()));
    if (live) drawStroke(ctx, live, nib());
    undo.disabled = clear.disabled = hang.disabled = !strokes.length;
  }

  function paintGuide() { size = write(setUp(guide, W, H), urdu, '#dccaa6'); }

  function movePen(x, y, lean = 0) {
    const k = sheet.clientWidth / W;
    qalam.style.transform = `translate(${x * k}px, ${y * k}px) rotate(${lean}deg)`;
  }
  const restPen = () => { qalam.classList.remove('writing'); movePen(W - 150, H - 80, 14); };

  /* The pen writes the name once, right to left, to show how it goes */
  function show() {
    stopShow();
    if (still.matches) return;
    const probe = document.createElement('canvas');
    probe.width = W; probe.height = H;
    const p = probe.getContext('2d', { willReadFrequently: true });
    write(p, urdu, '#000');
    const data = p.getImageData(0, 0, W, H).data;
    // For each column, the height of the ink nearest to where the pen already is
    const path = [];
    let y = null;
    for (let x = W - 1; x >= 0; x -= 3) {
      const runs = [];
      for (let r = 0, from = -1; r <= H; r++) {
        const on = r < H && data[(r * W + x) * 4 + 3] > 90;
        if (on && from < 0) from = r;
        if (!on && from >= 0) { if (r - from > 3) runs.push((from + r) / 2); from = -1; }
      }
      if (!runs.length) continue;
      const near = y === null ? runs[0] : runs.reduce((a, b) => (Math.abs(b - y) < Math.abs(a - y) ? b : a));
      y = y === null ? near : y + (near - y) * 0.3;
      path.push([x, y]);
    }
    if (!path.length) return;
    const ctx = setUp(ink, W, H);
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
      else demo = setTimeout(() => { ink.animate([{ opacity: 1 }, { opacity: 0 }], 500).onfinish = () => { if (demo) { demo = 0; paint(); restPen(); } }; }, 700);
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
    stopShow();
    sheet.setPointerCapture(e.pointerId);
    live = at(e).map(Math.round);
    live.id = e.pointerId;
    qalam.classList.add('writing');
    movePen(live[0], live[1], lean);
    paint();
  });
  sheet.addEventListener('pointermove', (e) => {
    if (demo) return;
    const [x, y] = at(e);
    lean += (Math.max(-16, Math.min(16, e.movementX * 1.4)) - lean) * 0.2;
    movePen(x, y, lean);
    if (!live || e.pointerId !== live.id) return;
    const ctx = ink.getContext('2d');
    ctx.fillStyle = ctx.strokeStyle = colour;
    const list = e.getCoalescedEvents?.();
    (list?.length ? list : [e]).forEach((step) => {
      const p = at(step), n = live.length;
      const lx = live[n - 2], ly = live[n - 1];
      if (Math.hypot(p[0] - lx, p[1] - ly) < 5) return;
      // Follow the hand a little loosely, which smooths out wobbles
      const nx = Math.round(lx + (p[0] - lx) * 0.65), ny = Math.round(ly + (p[1] - ly) * 0.65);
      live.push(nx, ny);
      drawStroke(ctx, [lx, ly, nx, ny], nib());
    });
  });
  const lift = (e) => {
    if (!live || e.pointerId !== live.id) return;
    strokes.push([...live]);
    live = null;
    qalam.classList.remove('writing');
    paint();
  };
  sheet.addEventListener('pointerup', lift);
  sheet.addEventListener('pointercancel', lift);
  sheet.addEventListener('pointerleave', () => { if (!live && !demo) restPen(); });

  /* Buttons */
  async function begin(text) {
    urdu = text;
    strokes = [];
    await document.fonts.load(`500 200px ${FONT}`, urdu).catch(() => {});
    studio.hidden = false;
    $('.studio-name').textContent = name;
    other.hidden = spellings.length < 2;
    $('.letters').replaceChildren(...urduLetters(urdu).map(([letter, called, sound]) => {
      const li = document.createElement('li');
      li.innerHTML = '<b lang="ur"></b><span></span><small></small>';
      li.children[0].textContent = letter; li.children[1].textContent = called; li.children[2].textContent = sound;
      return li;
    }));
    paintGuide(); paint(); restPen(); show();
  }
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    name = field.value.trim().replace(/\s+/g, ' ');
    spellings = spellInUrdu(name);
    $('.mark-note').textContent = spellings.length ? '' : 'Type your name in letters to see it in Urdu.';
    if (!spellings.length) return field.focus();
    field.blur(); // puts the phone keyboard away
    begin(spellings[0]).then(() => studio.scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth', block: 'nearest' }));
  });
  other.addEventListener('click', () => begin(spellings[(spellings.indexOf(urdu) + 1) % spellings.length]));
  watch.addEventListener('click', show);
  undo.addEventListener('click', () => { stopShow(); strokes.pop(); paint(); });
  clear.addEventListener('click', () => { stopShow(); strokes = []; paint(); });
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
    li.innerHTML = '<div class="mount"><canvas role="img"></canvas></div><p><span></span></p>';
    const canvas = li.querySelector('canvas');
    canvas.setAttribute('aria-label', `${mark.name} in Urdu: ${mark.urdu}`);
    li.querySelector('span').textContent = mark.name;
    if (mark.example) li.querySelector('p').insertAdjacentHTML('beforeend', '<small>Example</small>');
    let playing = 0;
    const draw = (portion = 1) => {
      const ctx = setUp(canvas, W, H);
      ctx.fillStyle = ctx.strokeStyle = mark.colour;
      if (mark.example) { ctx.beginPath(); ctx.rect(W * (1 - portion), 0, W, H); ctx.clip(); write(ctx, mark.urdu, mark.colour); return; }
      let left = mark.strokes.reduce((n, s) => n + s.length, 0) * portion;
      mark.strokes.forEach((s) => { if (left > 0) drawStroke(ctx, s, mark.nib, left); left -= s.length; });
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
    const mark = { name, urdu, colour, nib: Math.round(nib() * 10) / 10, strokes };
    await store.add(mark);
    const li = frame(mark);
    wall.prepend(li);
    li.draw(0);
    $('.gallery-empty').hidden = true;
    studio.hidden = true;
    form.reset();
    $('.mark-note').textContent = `Shukriya, ${name}! That’s “thank you” in Urdu.`;
    li.scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth', block: 'center' });
    if (still.matches) li.draw(); else { li.classList.add('new'); setTimeout(li.replay, 700); }
    strokes = [];
  });

  /* Draw when the section is opened, and again when its size changes */
  let width = 0;
  new ResizeObserver(() => {
    const now = root.clientWidth;
    if (!now || now === width) return;
    const first = !width;
    width = now;
    if (first) fill(); else [...wall.children].forEach((li) => li.draw());
    if (!studio.hidden) { stopShow(); paintGuide(); paint(); restPen(); }
  }).observe(root);
})();
