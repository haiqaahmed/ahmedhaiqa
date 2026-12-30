// Hovering over HAIQA, or clicking it, writes each letter's Urdu partner in its place.
// Then the colours move along the letters. The writing itself is in styles.css.
(() => {
  const button = document.querySelector('.name button');
  const letters = [...button.querySelectorAll('.letter')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const COLOURS = ['#ed1675', '#ff6a1f', '#009c98', '#7b4de0', '#568e35', '#00a5cc', '#ffc400', '#d4283c'];
  const SPEED = 900; // milliseconds each colour stays

  let hovering = false;
  let pinned = false; // a click keeps it going until the next click
  let timer = 0;
  let step = 0;

  function paint() {
    letters.forEach((letter, i) => { letter.style.fill = COLOURS[(step + i) % COLOURS.length]; });
    step++;
  }

  function update() {
    const play = hovering || pinned;
    button.setAttribute('aria-pressed', String(pinned));
    button.classList.toggle('playing', play);
    if (play && !timer) {
      paint();
      timer = setInterval(paint, calm.matches ? 1800 : SPEED);
    } else if (!play && timer) {
      clearInterval(timer);
      timer = 0;
    }
  }

  button.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'mouse') { hovering = true; update(); }
  });
  button.addEventListener('pointerleave', () => { hovering = false; update(); });
  button.addEventListener('click', () => { pinned = !pinned; update(); });
})();
