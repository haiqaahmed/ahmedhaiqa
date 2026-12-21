// A soft, hollow tabla tap for each menu click, made in the browser (no audio file).
const TABLA_VOLUME = 0.4; // 0 is silent, 1 is loud
const TABLA_NOTES = { '#work': 196, '#playground': 220, '#notes': 247, '#lore': 294 }; // pitch in Hz

function tablaTap(ctx, pitch, at) {
  const out = ctx.createGain();
  out.gain.value = TABLA_VOLUME;
  out.connect(ctx.destination);

  // The drum skin: a tabla's overtones are close to whole multiples of its pitch.
  // Each entry is [multiple, loudness, seconds to fade].
  [[1, 0.6, 0.34], [2, 0.26, 0.2], [3, 0.1, 0.12], [4.03, 0.04, 0.07]].forEach(([multiple, level, fade]) => {
    const tone = ctx.createOscillator();
    const gain = ctx.createGain();
    tone.frequency.setValueAtTime(pitch * multiple * 1.12, at);
    tone.frequency.exponentialRampToValueAtTime(pitch * multiple, at + 0.045);
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(level, at + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + fade);
    tone.connect(gain).connect(out);
    tone.start(at);
    tone.stop(at + fade + 0.02);
  });

  // The fingertip: a very short, muffled burst of noise.
  const length = Math.ceil(ctx.sampleRate * 0.03);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 3;
  const finger = ctx.createBufferSource();
  finger.buffer = buffer;
  const muffle = ctx.createBiquadFilter();
  muffle.type = 'bandpass';
  muffle.frequency.value = 1100;
  muffle.Q.value = 0.8;
  const fingerGain = ctx.createGain();
  fingerGain.gain.value = 0.3;
  finger.connect(muffle).connect(fingerGain).connect(out);
  finger.start(at);
}

// Safari can go silent when one AudioContext is reused, so every click gets a new one.
let tablaAudio = null;

function closeTabla(ctx) {
  if (ctx && ctx.state !== 'closed') ctx.close().catch(() => {});
}

async function playTabla(pitch) {
  closeTabla(tablaAudio);
  const ctx = new AudioContext();
  tablaAudio = ctx;
  setTimeout(() => closeTabla(ctx), 1500);
  await ctx.resume();
  if (ctx.state === 'running') tablaTap(ctx, pitch, ctx.currentTime + 0.02);
}

document.querySelectorAll('.side-nav a').forEach((link) => {
  link.addEventListener('click', () => {
    // If sound isn't available, the menu still works.
    playTabla(TABLA_NOTES[link.hash] ?? 220).catch(() => {});
  });
});
