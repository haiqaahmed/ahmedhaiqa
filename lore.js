// Lore: scrolling down pans sideways along a wall while photos slap down in stop motion.
//
// TO ADD YOUR PHOTOS: put them in images/lore, then set image: 'images/lore/name.jpg'
// and describe the picture in alt. Without an image, a coloured placeholder shows.
//   kind   wide, tall or square
//   x      where it lands along the wall   (100 = the height of the window)
//   y      how far down, from 0 (top) to 1 (bottom)
//   tilt   degrees
const LORE = [
  // Already on the wall when the page opens
  { kind: 'tall', x: -46, y: 0.55, tilt: -5, colour: '#702B70', alt: 'Photo 1' },
  { kind: 'tall', x: 50, y: 0.47, tilt: 5, colour: '#008D88', alt: 'Photo 2' },
  { kind: 'wide', x: 4, y: 0.52, tilt: 2, colour: '#F47721', alt: 'Photo 3' },
  // These land one by one
  { kind: 'square', x: 44, y: 0.58, tilt: -4, colour: '#F48DB1', alt: 'Photo 4' },
  { kind: 'wide', x: 74, y: 0.44, tilt: 3, colour: '#C51632', alt: 'Photo 5' },
  { kind: 'tall', x: 106, y: 0.56, tilt: -3, colour: '#FFD32A', alt: 'Photo 6' },
  { kind: 'wide', x: 136, y: 0.47, tilt: 4, colour: '#68A83B', alt: 'Photo 7' },
  { kind: 'square', x: 166, y: 0.57, tilt: -6, colour: '#00B8DF', alt: 'Photo 8' },
  { kind: 'wide', x: 194, y: 0.45, tilt: -2, colour: '#702B70', alt: 'Photo 9' },
  { kind: 'tall', x: 226, y: 0.54, tilt: 5, colour: '#F47721', alt: 'Photo 10' },
  { kind: 'wide', x: 256, y: 0.46, tilt: -4, colour: '#E91D78', alt: 'Photo 11' },
  { kind: 'square', x: 288, y: 0.56, tilt: 3, colour: '#008D88', alt: 'Photo 12' },
];
const LORE_FPS = 12; // lower is choppier

(() => {
  const section = document.getElementById('lore');
  const wall = section.querySelector('.wall');
  const track = section.querySelector('.wall-track');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  const SIZES = { wide: [88, 62], tall: [60, 80], square: [66, 66] };
  const START = 3; // how many are up when the page opens
  const STRIDE = 3; // how far the wall moves in one frame
  const SCROLL = 40; // pixels of scrolling for each frame
  const END = LORE[LORE.length - 1].x;
  const FRAMES = Math.ceil(END / STRIDE);

  /* ---- build the pieces ---- */
  const scraps = LORE.map((item, i) => {
    const el = document.createElement(item.image ? 'img' : 'div');
    el.className = 'scrap';
    if (item.image) {
      el.src = item.image;
      el.alt = item.alt || '';
    } else {
      el.textContent = item.alt;
      el.style.background = item.colour;
      el.style.color = ['#702B70', '#008D88', '#C51632', '#E91D78'].includes(item.colour) ? '#fff' : '#1c1c1c';
    }
    track.append(el);
    // It lands on the right-hand side, then travels across as you keep scrolling.
    return { ...item, el, frame: i < START ? -99 : Math.round((item.x - 28) / STRIDE) };
  });

  /* ---- one frame of the film ---- */
  // The same frame always wobbles the same way, like a real strip of film.
  const wobble = (a, b) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return (n - Math.floor(n)) * 2 - 1; };
  let unit = 7;
  let frame = 0;

  function draw() {
    const still = calm.matches;
    const move = still ? 0 : Math.min(frame * STRIDE, END) * unit;
    const shake = still || !frame ? 0 : 1;
    track.style.transform = `translate(${(-move + wobble(frame, 1) * 1.5 * shake).toFixed(1)}px, ${(wobble(frame, 2) * 2 * shake).toFixed(1)}px)`;
    const top = scraps.reduce((n, s, i) => (still || frame >= s.frame ? i : n), 0);
    scraps.forEach((s, i) => {
      const age = still ? 99 : frame - s.frame;
      s.el.style.visibility = age < 0 ? 'hidden' : 'visible';
      if (age < 0) return;
      // Slapped down over three frames from in front of the wall, then nudged a little for the next few.
      const [lift, turn] = [[34, 8], [10, -3]][age] || [0, 0];
      const nudge = age > 1 && age < 9 && !still ? wobble(frame, i + 3) * 0.7 : 0;
      // Older photos sink further back, so they slide past at different speeds.
      s.el.style.transform = `translate(-50%, -50%) translateZ(${((Math.max(i - top, -6) * 5 + lift) * unit).toFixed(1)}px) rotate(${(s.tilt + turn + nudge).toFixed(2)}deg)`;
    });
  }

  /* ---- playing it as you scroll ---- */
  const target = () => Math.max(0, Math.min(FRAMES, Math.round(-section.getBoundingClientRect().top / SCROLL)));
  let playing = false;
  function play() {
    const gap = target() - frame;
    if (section.hidden || !gap) { playing = false; return; }
    // Never faster than the film's frame rate; big scrolls skip ahead a few frames at a time.
    frame += Math.sign(gap) * Math.max(1, Math.round(Math.abs(gap) * 0.3));
    draw();
    setTimeout(play, 1000 / LORE_FPS);
  }
  function wake() {
    if (playing || section.hidden || calm.matches) return;
    playing = true;
    play();
  }

  function layout() {
    const w = wall.clientWidth;
    const h = wall.clientHeight;
    if (!w) return;
    unit = Math.min(h, w * 1.2) / 100;
    section.classList.toggle('still', calm.matches);
    section.style.setProperty('--length', `${h + FRAMES * SCROLL}px`);
    wall.style.setProperty('--depth', `${190 * unit}px`);
    track.style.fontSize = `${unit * 2.1}px`;
    track.style.left = calm.matches ? `${78 * unit}px` : '';
    track.style.width = calm.matches ? `${(END + 60) * unit}px` : '';
    wall.tabIndex = calm.matches ? 0 : -1;
    // On tall screens the photos spread further up and down.
    const spread = 1 + Math.max(0, h / (100 * unit) - 1) * 2;
    scraps.forEach((s) => {
      const [sw, sh] = SIZES[s.kind];
      Object.assign(s.el.style, { width: `${sw * unit}px`, height: `${sh * unit}px`, left: `${s.x * unit}px`, top: `${50 + (s.y - 0.5) * spread * 100}%` });
    });
    draw();
    wake();
  }

  new ResizeObserver(layout).observe(wall);
  addEventListener('scroll', wake, { passive: true });
  calm.addEventListener('change', layout);
})();
