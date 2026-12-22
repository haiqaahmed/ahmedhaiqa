// Eight rising sitar notes, one for each colour.
// The name plays the next note with each colour change; each coloured word has its own note.
const SITAR_VOLUME = 0.6; // 0 is silent, 1 is loud

const sitarNotes = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => {
  const note = new Audio(`sounds/sitar-${n}.mp3`);
  note.preload = 'auto';
  note.volume = SITAR_VOLUME;
  return note;
});

function playSitar(index) {
  const note = sitarNotes[index % sitarNotes.length];
  note.muted = false;
  note.currentTime = 0;
  note.play().catch(() => {}); // still blocked by the browser: stay silent
}

// Browsers block sound until the visitor has clicked or pressed a key once,
// so the first click anywhere quietly gets the notes ready.
function readySitar() {
  removeEventListener('click', readySitar, true);
  removeEventListener('keydown', readySitar, true);
  sitarNotes.filter((note) => note.paused).forEach((note) => {
    note.muted = true;
    note.play().then(() => {
      if (!note.muted) return; // already playing for real
      note.pause();
      note.currentTime = 0;
      note.muted = false;
    }).catch(() => { note.muted = false; });
  });
}
addEventListener('click', readySitar, true);
addEventListener('keydown', readySitar, true);

document.querySelectorAll('.intro li span, .intro li mark').forEach((word, index) => {
  word.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'mouse') playSitar(index);
  });
});
