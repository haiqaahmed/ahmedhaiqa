// The letters in the opening can be dragged, thrown, or moved with the arrow keys.
(() => {
  const stage = document.querySelector('.stage');
  const tidy = document.querySelector('.tidy');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const pieces = [...document.querySelectorAll('.letter')].map((el) => ({ el, x: 0, y: 0, vx: 0, vy: 0, spin: 0, frame: 0 }));

  const draw = (p) => {
    p.el.style.setProperty('--x', `${p.x}px`);
    p.el.style.setProperty('--y', `${p.y}px`);
    p.el.style.setProperty('--spin', `${p.spin}deg`);
  };

  // How far a letter can travel before it reaches the edge of the stage.
  const limits = (p) => {
    const s = stage.getBoundingClientRect();
    const parent = p.el.offsetParent.getBoundingClientRect();
    const left = parent.left - s.left + p.el.offsetLeft;
    const top = parent.top - s.top + p.el.offsetTop;
    return { x0: -left, x1: s.width - left - p.el.offsetWidth, y0: -top, y1: s.height - top - p.el.offsetHeight };
  };
  const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);

  const place = (p, x, y) => {
    const l = limits(p);
    p.x = clamp(x, l.x0, l.x1);
    p.y = clamp(y, l.y0, l.y1);
    draw(p);
    tidy.hidden = false;
  };

  const glide = (p) => {
    const l = limits(p);
    let last = performance.now();
    const step = (now) => {
      const dt = Math.min(now - last, 32);
      last = now;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.spin += p.vx * dt * 0.06;
      if (p.x < l.x0 || p.x > l.x1) { p.x = clamp(p.x, l.x0, l.x1); p.vx *= -0.6; }
      if (p.y < l.y0 || p.y > l.y1) { p.y = clamp(p.y, l.y0, l.y1); p.vy *= -0.6; }
      const drag = Math.pow(0.996, dt);
      p.vx *= drag;
      p.vy *= drag;
      draw(p);
      if (Math.hypot(p.vx, p.vy) > 0.02) p.frame = requestAnimationFrame(step);
    };
    p.frame = requestAnimationFrame(step);
  };

  const pickUp = (p) => {
    cancelAnimationFrame(p.frame);
    p.vx = p.vy = 0;
    p.el.classList.remove('returning');
  };

  pieces.forEach((p) => {
    let grab = null;

    p.el.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      pickUp(p);
      p.el.setPointerCapture(e.pointerId);
      p.el.classList.add('held');
      grab = { dx: e.clientX - p.x, dy: e.clientY - p.y, px: e.clientX, py: e.clientY, t: e.timeStamp };
    });
    p.el.addEventListener('pointermove', (e) => {
      if (!grab) return;
      const dt = Math.max(e.timeStamp - grab.t, 1);
      p.vx = p.vx * 0.6 + ((e.clientX - grab.px) / dt) * 0.4;
      p.vy = p.vy * 0.6 + ((e.clientY - grab.py) / dt) * 0.4;
      Object.assign(grab, { px: e.clientX, py: e.clientY, t: e.timeStamp });
      place(p, e.clientX - grab.dx, e.clientY - grab.dy);
    });
    const drop = (e) => {
      if (!grab) return;
      const heldStill = e.timeStamp - grab.t > 80;
      grab = null;
      p.el.classList.remove('held');
      if (e.type === 'pointerup' && !heldStill && !calm.matches) glide(p);
    };
    p.el.addEventListener('pointerup', drop);
    p.el.addEventListener('pointercancel', drop);

    p.el.addEventListener('keydown', (e) => {
      const move = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] }[e.key];
      if (!move) return;
      e.preventDefault();
      pickUp(p);
      place(p, p.x + move[0], p.y + move[1]);
    });
  });

  const reset = () => {
    pieces.forEach((p) => {
      pickUp(p);
      p.el.classList.add('returning');
      p.x = p.y = p.spin = 0;
      draw(p);
    });
    tidy.hidden = true;
  };
  tidy.addEventListener('click', () => { reset(); pieces[0].el.focus({ preventScroll: true }); });

  let width = innerWidth;
  addEventListener('resize', () => {
    if (innerWidth !== width) { width = innerWidth; reset(); }
  });
})();
