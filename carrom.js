// The carrom board in Playground. Pull the striker back and let go: it knocks a coin
// into a pocket, and that pocket's project card slides out. Every shot finds a pocket.
// All distances are in board units (the board artwork is 1213 x 1199).
(() => {
  const board = document.querySelector('.carrom');
  const svg = board.querySelector('.pieces');
  const strikerButton = board.querySelector('.striker');
  const pocketButtons = [...board.querySelectorAll('.pocket')];
  const status = document.getElementById('carrom-status');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  const CENTRE = { x: 606, y: 598.5 };
  const COIN = 42; // radius
  const STRIKER = 64; // radius
  const CATCH = 78; // how close a coin has to get to fall in (the pocket itself is 44)
  const COIN_SPOT = 162; // how far the coins sit from the centre, across and down
  const MAX_PULL = 95;
  const STEP = 1 / 240;

  // Same order as the pocket buttons in index.html.
  const pockets = [
    { x: 89, y: 89, coin: 'red' },
    { x: 1123, y: 89, coin: 'navy' },
    { x: 89, y: 1108, coin: 'navy' },
    { x: 1123, y: 1108, coin: 'ivory' },
  ].map((p, i) => {
    const sx = Math.sign(p.x - CENTRE.x);
    const sy = Math.sign(p.y - CENTRE.y);
    const card = document.getElementById(`card-${pocketButtons[i].dataset.project}`);
    return { ...p, sx, sy, card, name: card.querySelector('h2').textContent, spot: { x: CENTRE.x + sx * COIN_SPOT, y: CENTRE.y + sy * COIN_SPOT } };
  });

  /* ---- drawing ---- */
  const make = (tag, attrs, parent = svg) => {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
    parent.append(el);
    return el;
  };
  const makePiece = (file, r) => {
    const g = make('g', {});
    make('circle', { class: 'piece-shadow', cx: 3, cy: 6, r }, g);
    make('image', { href: `images/carrom/${file}.webp`, x: -r, y: -r, width: r * 2, height: r * 2 }, g);
    return g;
  };
  const put = (el, x, y, scale = 1, turn = 0) => el.setAttribute('transform', `translate(${x} ${y}) rotate(${turn}) scale(${scale})`);

  pockets.forEach((p) => {
    p.arrow = make('g', { transform: `translate(${p.sx > 0 ? 1212 : 0} ${p.sy > 0 ? 1197 : 0}) scale(${-p.sx} ${-p.sy})` });
    make('path', { class: 'printed', d: 'M232 219 L164 152 M206 158 L161 149 L170 194' }, p.arrow); // hides the arrow printed on the board
    const arrow = make('g', { class: 'arrow' }, p.arrow);
    const shape = 'M258 245 L164 152 M206 154 L161 149 L166 194';
    make('path', { class: 'edge', d: shape }, arrow);
    make('path', { d: shape }, arrow);
    p.ring = make('circle', { class: 'ring', cx: p.x, cy: p.y, r: 50 });
  });
  const trailEdge = make('path', { class: 'trail edge' });
  const trailDots = make('path', { class: 'trail dot' });
  pockets.forEach((p) => {
    p.piece = makePiece(`coin-${p.coin}`, COIN);
    put(p.piece, p.spot.x, p.spot.y);
  });
  const shine = make('radialGradient', { id: 'striker-glow' });
  [[0, 1], [0.5, 1], [0.72, 0.6], [1, 0]].forEach(([offset, opacity]) => make('stop', { offset, 'stop-color': '#e91d78', 'stop-opacity': opacity }, shine));
  const striker = makePiece('striker', STRIKER);
  striker.prepend(
    make('circle', { class: 'glow', r: STRIKER + 58, fill: 'url(#striker-glow)' }, striker),
    make('circle', { class: 'glow-ring', r: STRIKER + 6 }, striker),
  );
  striker.querySelector('image').before(make('circle', { class: 'rim', r: STRIKER + 5 }, striker)); // stands out from the medallion
  put(striker, CENTRE.x, CENTRE.y);

  /* ---- the shot ---- */
  // Picks the pocket nearest to the aim and works out a shot that is sure to hit its coin.
  function plan(aimX, aimY, pull) {
    const len = Math.hypot(aimX, aimY) || 1;
    const ux = aimX / len;
    const uy = aimY / len;
    const index = pockets.reduce((best, p, i) => (p.sx * ux + p.sy * uy > pockets[best].sx * ux + pockets[best].sy * uy ? i : best), 0);
    const p = pockets[index];
    const x = CENTRE.x - ux * pull;
    const y = CENTRE.y - uy * pull;
    // Aiming off to one side clips the coin a little on that side, never enough to miss.
    const off = (p.sx * uy - p.sy * ux) * 24;
    const tx = p.spot.x - p.sy * off * 0.7 - x;
    const ty = p.spot.y + p.sx * off * 0.7 - y;
    const d = Math.hypot(tx, ty);
    const speed = 950 + pull * 5;
    return { index, x, y, vx: (tx / d) * speed, vy: (ty / d) * speed };
  }

  function start(shot) {
    const p = pockets[shot.index];
    return { p, hit: false, done: false, time: 0, s: { x: shot.x, y: shot.y, vx: shot.vx, vy: shot.vy }, c: { x: p.spot.x, y: p.spot.y, vx: 0, vy: 0 } };
  }

  function advance(g) {
    const { s, c, p } = g;
    g.time += STEP;
    s.x += s.vx * STEP;
    s.y += s.vy * STEP;
    const slow = Math.exp(-(g.hit ? 7 : 0.4) * STEP);
    s.vx *= slow;
    s.vy *= slow;
    if (!g.hit) {
      const nx = c.x - s.x;
      const ny = c.y - s.y;
      const d = Math.hypot(nx, ny);
      if (d <= COIN + STRIKER) {
        const push = (s.vx * nx + s.vy * ny) / d;
        c.vx = (nx / d) * push;
        c.vy = (ny / d) * push;
        s.vx = (s.vx - c.vx) * 0.5 + c.vx * 0.22;
        s.vy = (s.vy - c.vy) * 0.5 + c.vy * 0.22;
        g.hit = true;
      }
      return;
    }
    // Gentle aim assistance: bend the coin's path towards the pocket.
    const dx = p.x - c.x;
    const dy = p.y - c.y;
    const d = Math.hypot(dx, dy);
    const speed = Math.max(Math.hypot(c.vx, c.vy) * Math.exp(-0.9 * STEP), 480);
    const bend = Math.min(1, 6 * STEP);
    const vx = c.vx + (dx / d * speed - c.vx) * bend;
    const vy = c.vy + (dy / d * speed - c.vy) * bend;
    const v = Math.hypot(vx, vy) || 1;
    c.vx = (vx / v) * speed;
    c.vy = (vy / v) * speed;
    c.x += c.vx * STEP;
    c.y += c.vy * STEP;
    if (d < CATCH || g.time > 3) g.done = true;
  }

  /* ---- aiming ---- */
  let moving = false;
  let shot = null;

  function clearAim() {
    shot = null;
    trailEdge.removeAttribute('d');
    trailDots.removeAttribute('d');
    pockets.forEach((p) => { p.ring.classList.remove('on'); p.arrow.classList.remove('aimed'); });
  }

  // The dotted line is the real shot, worked out in advance.
  function showAim(next) {
    clearAim();
    shot = next;
    const g = start(shot);
    const before = [[g.s.x, g.s.y]];
    const after = [[g.c.x, g.c.y]];
    while (!g.done) {
      advance(g);
      if (g.hit) after.push([g.c.x, g.c.y]);
      else before[1] = [g.s.x, g.s.y];
    }
    after.push([g.p.x, g.p.y]);
    const line = (pts) => `M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`;
    const d = line(before) + line(after);
    trailEdge.setAttribute('d', d);
    trailDots.setAttribute('d', d);
    g.p.ring.classList.add('on');
    g.p.arrow.classList.add('aimed');
    put(striker, shot.x, shot.y);
  }

  /* ---- playing it out ---- */
  const wait = (ms) => new Promise((r) => { setTimeout(r, ms); });
  const tween = (ms, draw) => new Promise((resolve) => {
    const t0 = performance.now();
    const frame = (now) => {
      const t = Math.min(Math.max((now - t0) / ms, 0), 1);
      draw(t);
      if (t < 1) requestAnimationFrame(frame);
      else resolve();
    };
    requestAnimationFrame(frame);
  });

  const roll = (g) => new Promise((resolve) => {
    let last = performance.now();
    let owed = 0;
    const frame = (now) => {
      owed += Math.min(Math.max(now - last, 0), 50) / 1000;
      last = now;
      while (owed >= STEP && !g.done) { advance(g); owed -= STEP; }
      put(striker, g.s.x, g.s.y, 1, (g.s.x - CENTRE.x) * 0.25);
      put(g.p.piece, g.c.x, g.c.y, 1, (g.c.x - g.p.spot.x) * 0.3);
      if (g.done) resolve();
      else requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });

  let newest = 0;
  function reveal(p) {
    const again = !p.card.hidden;
    p.card.hidden = false;
    p.card.classList.remove('slide', 'again');
    p.ring.classList.remove('won');
    void p.card.offsetWidth; // lets the animations play again
    p.ring.getBoundingClientRect();
    p.card.classList.add(again ? 'again' : 'slide');
    p.ring.classList.add('won');
    newest -= 1;
    p.card.style.order = newest; // under the board, the newest card comes first
    status.textContent = `${p.name} ${again ? 'is already open' : 'unlocked'}. Its card has a link to the case study.`;
    if (matchMedia('(max-width: 1000px)').matches) {
      p.card.scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' });
    }
  }

  /* ---- a little carrom story after each pocketed coin ---- */
  const egg = document.querySelector('.egg');
  const facts = [...egg.querySelectorAll('.fact')];
  let told = 0;
  async function tellFact() {
    const old = facts.find((f) => f.classList.contains('on'));
    if (old && !calm.matches) {
      await old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: 'none' }).finished;
    }
    old?.classList.remove('on');
    const fact = facts[told % facts.length]; // all four, in order, before any repeats
    told += 1;
    egg.classList.remove('draw');
    void egg.offsetWidth; // lets the arrow draw itself again
    fact.classList.add('on');
    egg.classList.add('on', 'draw');
    status.textContent += ` ${fact.textContent}`; // for screen readers
  }

  async function shoot(next) {
    clearAim();
    const g = start(next);
    const { p } = g;
    if (calm.matches) {
      put(striker, CENTRE.x, CENTRE.y);
      reveal(p);
      tellFact();
      return;
    }
    moving = true;
    svg.classList.add('busy');
    await roll(g);
    const { x, y } = g.c;
    await tween(200, (t) => put(p.piece, x + (p.x - x) * t, y + (p.y - y) * t, 1 - t * 0.55));
    p.piece.style.opacity = 0;
    reveal(p);
    await wait(350);
    tellFact();
    // Bring the striker home and set out a fresh coin.
    const from = { x: g.s.x, y: g.s.y };
    const turn = (from.x - CENTRE.x) * 0.25;
    await tween(420, (t) => {
      const e = 1 - (1 - t) ** 3;
      put(striker, from.x + (CENTRE.x - from.x) * e, from.y + (CENTRE.y - from.y) * e, 1, turn * (1 - e));
    });
    p.piece.style.opacity = 1;
    await tween(260, (t) => put(p.piece, p.spot.x, p.spot.y, t < 0.7 ? (t / 0.7) * 1.12 : 1.12 - ((t - 0.7) / 0.3) * 0.12));
    moving = false;
    svg.classList.remove('busy');
  }

  /* ---- mouse and touch ---- */
  let grab = null;
  strikerButton.addEventListener('pointerdown', (e) => {
    if (moving || e.button !== 0) return;
    strikerButton.setPointerCapture(e.pointerId);
    strikerButton.classList.add('held');
    grab = { x: e.clientX, y: e.clientY, unit: 1213 / board.clientWidth };
  });
  strikerButton.addEventListener('pointermove', (e) => {
    if (!grab) return;
    const dx = (e.clientX - grab.x) * grab.unit;
    const dy = (e.clientY - grab.y) * grab.unit;
    const pull = Math.min(Math.hypot(dx, dy), MAX_PULL);
    if (pull < 14) {
      clearAim();
      put(striker, CENTRE.x + dx, CENTRE.y + dy);
    } else {
      showAim(plan(-dx, -dy, pull));
    }
  });
  const letGo = (e) => {
    if (!grab) return;
    grab = null;
    strikerButton.classList.remove('held');
    if (shot && e.type === 'pointerup') {
      shoot(shot);
    } else {
      clearAim();
      put(striker, CENTRE.x, CENTRE.y);
    }
  };
  strikerButton.addEventListener('pointerup', letGo);
  strikerButton.addEventListener('pointercancel', letGo);

  /* ---- keyboard ---- */
  const key = { x: -1, y: -1 };
  const keyAim = () => {
    showAim(plan(key.x, key.y, 60));
    status.textContent = `Aiming at ${pockets[shot.index].name}.`;
  };
  strikerButton.addEventListener('keydown', (e) => {
    const move = { ArrowLeft: ['x', -1], ArrowRight: ['x', 1], ArrowUp: ['y', -1], ArrowDown: ['y', 1] }[e.key];
    if (move) {
      e.preventDefault();
      if (moving) return;
      [key[move[0]]] = [move[1]];
      keyAim();
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (moving || e.repeat) return;
      if (shot) shoot(shot);
      else keyAim();
    } else if (e.key === 'Escape' && shot && !moving) {
      clearAim();
      put(striker, CENTRE.x, CENTRE.y);
    }
  });
  strikerButton.addEventListener('blur', () => {
    if (moving || grab) return;
    clearAim();
    put(striker, CENTRE.x, CENTRE.y);
  });

  /* ---- clicking a pocket plays the shot for you ---- */
  pocketButtons.forEach((button, i) => {
    const p = pockets[i];
    button.addEventListener('click', () => {
      if (moving) reveal(p);
      else shoot(plan(p.sx, p.sy, 0));
    });
    const light = (on) => () => { if (!shot) p.ring.classList.toggle('on', on); };
    button.addEventListener('pointerenter', light(true));
    button.addEventListener('pointerleave', light(false));
  });
})();
