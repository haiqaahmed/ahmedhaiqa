// Hovering over HAIQA prints the Urdu name over it in see-through ink.
// On a phone, tapping turns it on and off.
(() => {
  const button = document.querySelector('.name button');
  let hovering = false;
  let pinned = false; // a click keeps it on until the next click

  function update() {
    button.setAttribute('aria-pressed', String(pinned));
    button.classList.toggle('over', hovering || pinned);
  }

  button.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'mouse') { hovering = true; update(); }
  });
  button.addEventListener('pointerleave', () => { hovering = false; update(); });
  button.addEventListener('click', () => { pinned = !pinned; update(); });
})();
