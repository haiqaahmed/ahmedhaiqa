// Hovering over a word with data-preview="name" opens the card with id="preview-name".
// The card sits above the word and follows the mouse sideways. On touch screens, tap the word.
document.querySelectorAll('[data-preview]').forEach((word) => {
  const card = document.getElementById(`preview-${word.dataset.preview}`);
  const GAP = 10; // space between the word and the card
  word.style.setProperty('--colour', card.style.getPropertyValue('--colour'));

  function place(mouseX) {
    const w = word.getBoundingClientRect();
    const x = Math.min(Math.max(mouseX - card.offsetWidth / 2, 8), document.documentElement.clientWidth - card.offsetWidth - 8);
    const above = w.top - card.offsetHeight - GAP;
    const below = above < 8;
    card.classList.toggle('below', below);
    card.style.translate = `${x}px ${below ? w.bottom + GAP : above}px`;
  }
  function open(mouseX) {
    place(mouseX);
    word.classList.add('is-open');
    card.classList.add('is-open');
  }
  function close() {
    word.classList.remove('is-open');
    card.classList.remove('is-open');
  }

  word.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') open(e.clientX); });
  word.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') place(e.clientX); });
  word.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') close(); });
  word.addEventListener('click', (e) => { if (e.pointerType !== 'mouse') open(e.clientX); });
  addEventListener('pointerdown', (e) => { if (e.target !== word) close(); });
  addEventListener('scroll', close, { passive: true });
});
