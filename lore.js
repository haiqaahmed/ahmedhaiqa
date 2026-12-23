// Lore: scrolling down pans sideways along a wall while photos slap down in stop motion.
//
// TO ADD YOUR PHOTOS: put them in images/lore, then set image: 'images/lore/name.jpg'
// and describe the picture in alt. Without an image, a coloured placeholder shows.
//   kind   wide, tall, square, polaroid, strip (three pictures: images: [...]), note or ticket
//   x      where it lands along the wall   (100 = the height of the window)
//   y      how far down, from 0 (top) to 1 (bottom)
//   tilt   degrees
const LORE = [
  // Already on the wall when the page opens
  { kind: 'tall', x: -44, y: 0.6, tilt: -5, colour: '#702B70', alt: 'Photo 1' },
  { kind: 'ticket', x: 40, y: 0.66, tilt: 7, text: 'ticket\nstub' },
  { kind: 'wide', x: 8, y: 0.57, tilt: 2, colour: '#F47721', alt: 'Photo 2', magnet: true },
  { kind: 'note', x: -17, y: 0.25, tilt: -6, colour: '#c9ea4f', text: 'keep\nscrolling' },
  // These land one by one
  { kind: 'tall', x: 35, y: 0.48, tilt: 5, colour: '#008D88', alt: 'Photo 3' },
  { kind: 'polaroid', x: 57, y: 0.38, tilt: -6, colour: '#F48DB1', alt: 'Photo 4' },
  { kind: 'wide', x: 82, y: 0.58, tilt: -3, colour: '#C51632', alt: 'Photo 5', magnet: true },
  { kind: 'note', x: 105, y: 0.28, tilt: 6, colour: '#9fd8ee', text: 'your\nnote here' },
  { kind: 'tall', x: 126, y: 0.53, tilt: -2, colour: '#FFD32A', alt: 'Photo 6' },
  { kind: 'strip', x: 150, y: 0.52, tilt: 8, colour: '#8a8a8a', alt: 'Photo strip' },
  { kind: 'wide', x: 172, y: 0.45, tilt: 4, colour: '#68A83B', alt: 'Photo 7', magnet: true },
  { kind: 'polaroid', x: 198, y: 0.62, tilt: -7, colour: '#00B8DF', alt: 'Photo 8' },
  { kind: 'ticket', x: 217, y: 0.42, tilt: -9, text: 'ticket\nstub' },
  { kind: 'wide', x: 239, y: 0.55, tilt: 2, colour: '#702B70', alt: 'Photo 9' },
  { kind: 'square', x: 266, y: 0.44, tilt: -5, colour: '#F47721', alt: 'Photo 10', magnet: true },
  { kind: 'note', x: 287, y: 0.72, tilt: 5, colour: '#c9ea4f', text: 'your\nnote here' },
  { kind: 'tall', x: 308, y: 0.5, tilt: 3, colour: '#E91D78', alt: 'Photo 11' },
  { kind: 'wide', x: 337, y: 0.56, tilt: -3, colour: '#008D88', alt: 'Photo 12', magnet: true },
];
const LORE_FPS = 12; // lower is choppier

(() => {
  const section = document.getElementById('lore');
  const wall = section.querySelector('.wall');
  const back = section.querySelector('.wall-back');
  const track = section.querySelector('.wall-track');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  const SIZES = { wide: [84, 59], tall: [57, 75], square: [62, 62], polaroid: [45, 55], strip: [22, 72], note: [33, 33], ticket: [24, 52] };
  const START = 4; // how many are up when the page opens
  const STRIDE = 3; // how far the wall moves in one frame
  const SCROLL = 36; // pixels of scrolling for each frame
  const END = LORE[LORE.length - 1].x;
  const FRAMES = Math.ceil(END / STRIDE);

  /* ---- papers already stuck underneath, all along the wall ---- */
  const PAPERS = ['lined', 'kraft', 'grid', 'plain', 'stripe', 'map'];
  const papers = [];
  for (let n = 0, x = -78; x < END + 85; n += 1, x += 21) {
    const el = document.createElement('div');
    el.className = `scrap paper ${PAPERS[(n * 5) % PAPERS.length]}`;
    el.setAttribute('aria-hidden', 'true');
    track.append(el);
    papers.push({ el, x, y: n % 2 ? 0.87 : 0.13, w: 40 + ((n * 7) % 5) * 5, h: 44 + ((n * 3) % 4) * 5, tilt: ((n * 37) % 23) - 11 });
  }

  /* ---- build the pieces ---- */
  const picture = (src, item) => {
    if (src) {
      const img = new Image();
      img.src = src;
      img.alt = item.alt || '';
      return img;
    }
    const blank = document.createElement('div');
    blank.className = 'blank';
    blank.style.background = item.colour;
    blank.style.color = ['#FFD32A', '#F48DB1', '#00B8DF', '#F47721', '#68A83B'].includes(item.colour) ? '#1c1c1c' : '#fff';
    if (item.kind !== 'strip') blank.textContent = item.alt;
    return blank;
  };
  const scraps = LORE.map((item, i) => {
    const el = document.createElement('figure');
    el.className = `scrap ${item.kind}${item.magnet ? ' magnet' : ''}`;
    if (item.text) {
      el.textContent = item.text;
      if (item.colour) el.style.background = item.colour;
    } else if (item.kind === 'strip') {
      [0, 1, 2].forEach((n) => el.append(picture(item.images?.[n], item)));
    } else {
      el.append(picture(item.image, item));
    }
    track.append(el);
    // It lands just right of centre, a moment before the wall catches up with it.
    return { ...item, el, frame: i < START ? -99 : Math.round((item.x - 10) / STRIDE) };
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
    back.style.transform = `translateX(${((move * 0.3) % 160).toFixed(1)}px)`; // the other way
    scraps.forEach((s, i) => {
      const age = still ? 99 : frame - s.frame;
      s.el.style.visibility = age < 0 ? 'hidden' : 'visible';
      if (age < 0) return;
      // Slapped down over three frames, then nudged a little for the next few.
      const [scale, turn, lift] = [[1.2, 8, -7], [1.07, -3, -2]][age] || [1, 0, 0];
      const nudge = age > 1 && age < 9 && !still ? wobble(frame, i + 3) * 0.7 : 0;
      s.el.style.transform = `translate(-50%, -50%) translateY(${lift * unit}px) rotate(${(s.tilt + turn + nudge).toFixed(2)}deg) scale(${scale})`;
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
    track.style.fontSize = `${unit * 2.1}px`;
    track.style.left = calm.matches ? `${78 * unit}px` : '';
    track.style.width = calm.matches ? `${(END + 60) * unit}px` : '';
    wall.tabIndex = calm.matches ? 0 : -1;
    papers.forEach((s) => {
      Object.assign(s.el.style, { width: `${s.w * unit}px`, height: `${s.h * unit}px`, left: `${s.x * unit}px`, top: `${s.y * 100}%`, transform: `translate(-50%, -50%) rotate(${s.tilt}deg)` });
    });
    scraps.forEach((s) => {
      const [sw, sh] = SIZES[s.kind];
      Object.assign(s.el.style, { width: `${sw * unit}px`, height: `${sh * unit}px`, left: `${s.x * unit}px`, top: `${s.y * 100}%` });
    });
    draw();
    wake();
  }

  new ResizeObserver(layout).observe(wall);
  addEventListener('scroll', wake, { passive: true });
  calm.addEventListener('change', layout);
})();
