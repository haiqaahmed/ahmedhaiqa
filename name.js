// Hovering over HAIQA, or clicking it, swaps it for the Urdu calligraphy.
// Each colour pops out on top of the one before.
(() => {
  const button = document.querySelector('.name button');
  const colours = [...button.querySelectorAll('img')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const SPEED = 550; // milliseconds each colour stays

  let hovering = false;
  let pinned = false; // a click keeps it going until the next click
  let timer = 0;
  let index = -1;

  function next() {
    const last = colours[index];
    index = (index + 1) % colours.length;
    colours.forEach((img) => img.classList.remove('under', 'pop'));
    last?.classList.add('under');
    colours[index].classList.add('pop');
  }

  function update() {
    const play = hovering || pinned;
    button.setAttribute('aria-pressed', String(pinned));
    if (play && !timer) {
      button.classList.remove('back');
      button.classList.add('playing');
      next();
      timer = setInterval(next, calm.matches ? 1500 : SPEED);
    } else if (!play && timer) {
      clearInterval(timer);
      timer = 0;
      index = -1;
      colours.forEach((img) => img.classList.remove('under', 'pop'));
      button.classList.remove('playing');
      button.classList.add('back');
    }
  }

  button.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'mouse') { hovering = true; update(); }
  });
  button.addEventListener('pointerleave', () => { hovering = false; update(); });
  button.addEventListener('click', () => { pinned = !pinned; update(); });
})();
