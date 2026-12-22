// Hovering over HAIQA, or clicking it, swaps it for the Urdu calligraphy.
// The colours then change one after another.
(() => {
  const button = document.querySelector('.name button');
  const colours = [...button.querySelectorAll('img')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const SPEED = 900; // milliseconds each colour stays

  let hovering = false;
  let pinned = false; // a click keeps it going until the next click
  let timer = 0;
  let index = -1;

  function next() {
    index = (index + 1) % colours.length;
    colours.forEach((img, i) => img.classList.toggle('show', i === index));
    if (hovering) playSitar(index); // one sitar note per colour, only while hovering
  }

  function update() {
    const play = hovering || pinned;
    button.setAttribute('aria-pressed', String(pinned));
    if (play && !timer) {
      button.classList.add('playing');
      next();
      timer = setInterval(next, calm.matches ? 1800 : SPEED);
    } else if (!play && timer) {
      clearInterval(timer);
      timer = 0;
      index = -1;
      colours.forEach((img) => img.classList.remove('show'));
      button.classList.remove('playing');
    }
  }

  button.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'mouse') { hovering = true; update(); }
  });
  button.addEventListener('pointerleave', () => { hovering = false; update(); });
  button.addEventListener('click', () => { pinned = !pinned; update(); });
})();
