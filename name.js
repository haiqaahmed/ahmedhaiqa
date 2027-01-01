// Hovering over HAIQA prints the Urdu name over it, and both names change colour.
// On a phone, tapping turns it on and off.
(() => {
  const button = document.querySelector('.name button');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const SPEED = 900; // milliseconds each set of colours stays

  // Each row: HAIQA, the Urdu name, and where the two cross
  const COLOURS = [
    ['#ED1675', '#009C98', '#16465F'],
    ['#009C98', '#FFCE24', '#568E35'],
    ['#FFCE24', '#ED1675', '#8B293E'],
    ['#16465F', '#B96D7D', '#F4E5CD'],
    ['#568E35', '#FFCE24', '#16465F'],
    ['#8B293E', '#009C98', '#F4E5CD'],
    ['#B96D7D', '#16465F', '#FFCE24'],
    ['#454545', '#ED1675', '#FCFCFC'],
  ];

  let hovering = false;
  let pinned = false; // a click keeps it on until the next click
  let timer = 0;
  let index = -1;

  function next() {
    index = (index + 1) % COLOURS.length;
    ['--haiqa', '--urdu', '--cross'].forEach((name, i) => button.style.setProperty(name, COLOURS[index][i]));
  }

  function update() {
    const on = hovering || pinned;
    button.setAttribute('aria-pressed', String(pinned));
    button.classList.toggle('over', on);
    if (on && !timer) {
      index = -1;
      next();
      timer = setInterval(next, calm.matches ? 2400 : SPEED);
    } else if (!on && timer) {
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
