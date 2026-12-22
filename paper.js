// A soft paper flip when the mouse moves onto the name. To use your own
// recording, replace sounds/paper-flip.wav.
(() => {
  const name = document.querySelector('.name button');
  const paper = new Audio('sounds/paper-flip.wav');
  paper.preload = 'auto';
  paper.volume = 0.7; // 0 is silent, 1 is loud

  // Browsers block sound until the visitor has clicked or pressed a key once,
  // so the first click anywhere quietly gets the sound ready.
  const unlock = () => {
    removeEventListener('click', unlock, true);
    removeEventListener('keydown', unlock, true);
    paper.muted = true;
    paper.play().then(() => { paper.pause(); paper.currentTime = 0; }).catch(() => {}).finally(() => { paper.muted = false; });
  };
  addEventListener('click', unlock, true);
  addEventListener('keydown', unlock, true);

  name.addEventListener('pointerenter', (e) => {
    if (e.pointerType !== 'mouse') return;
    paper.currentTime = 0;
    paper.play().catch(() => {}); // still blocked: the colours play without sound
  });
})();
