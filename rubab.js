// One warm rubab pluck when you click the logo.
const RUBAB_VOLUME = 0.45; // 0 is silent, 1 is loud

(() => {
  const pluck = new Audio('sounds/rubab.mp3');
  pluck.preload = 'auto';
  pluck.volume = RUBAB_VOLUME;
  document.querySelector('.logo').addEventListener('click', () => {
    pluck.currentTime = 0;
    pluck.play().catch(() => {}); // sound blocked: the link still works
  });
})();
