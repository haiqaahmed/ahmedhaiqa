// Scrambles private/scotiabank.html into work/scotiabank/locked.js so it can only be read with the password.
// Run it after editing that file:   node lock.mjs "the password"
// Capital letters, spaces and punctuation in the password don't matter.
// The videos in private/clips are scrambled the same way, into work/scotiabank/clips.
// The private folder is never uploaded. Lost it?   node lock.mjs --open "the password"   writes it back.
import { webcrypto as c } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
const back = process.argv[2] === '--open';
const word = (process.argv[back ? 3 : 2] || '').toLowerCase().replace(/[^a-z0-9]/g, '');
if (!word) { console.error('Add the password, like: node lock.mjs "the password"'); process.exit(1); }
const out = 'work/scotiabank/locked.js', src = 'private/scotiabank.html', rounds = 600000;
const b64 = (b) => Buffer.from(b).toString('base64');
const from = 'private/clips/', to = 'work/scotiabank/clips/';
const saved = () => JSON.parse(readFileSync(out, 'utf8').replace(/^window\.LOCKED = |;\s*$/g, ''));
const unscramble = (key, file) => { const b = readFileSync(file); return c.subtle.decrypt({ name: 'AES-GCM', iv: b.subarray(0, 12) }, key, b.subarray(12)).catch(() => null); };
const derive = async (salt, n) => c.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: n }, await c.subtle.importKey('raw', new TextEncoder().encode(word), 'PBKDF2', false, ['deriveKey']), { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
if (back) {
  const l = saved(), key = await derive(Buffer.from(l.salt, 'base64'), l.rounds);
  const page = await c.subtle.decrypt({ name: 'AES-GCM', iv: Buffer.from(l.iv, 'base64') }, key, Buffer.from(l.data, 'base64'));
  mkdirSync(from, { recursive: true });
  for (const f of existsSync(to) ? readdirSync(to) : []) writeFileSync(from + f.replace('.bin', '.mp4'), Buffer.from(await unscramble(key, to + f)));
  writeFileSync(src, Buffer.from(page));
} else {
  // The same salt is kept so videos that didn't change don't need uploading again
  const salt = existsSync(out) ? Buffer.from(saved().salt, 'base64') : c.getRandomValues(new Uint8Array(16)), key = await derive(salt, rounds), iv = c.getRandomValues(new Uint8Array(12));
  const data = await c.subtle.encrypt({ name: 'AES-GCM', iv }, key, readFileSync(src));
  writeFileSync(out, `window.LOCKED = ${JSON.stringify({ rounds, salt: b64(salt), iv: b64(iv), data: b64(data) })};\n`);
  mkdirSync(to, { recursive: true });
  for (const f of existsSync(from) ? readdirSync(from).filter((n) => n.endsWith('.mp4')) : []) {
    const file = to + f.replace('.mp4', '.bin'), clip = readFileSync(from + f);
    const old = existsSync(file) && await unscramble(key, file);
    if (old && Buffer.from(old).equals(clip)) continue;
    const n = c.getRandomValues(new Uint8Array(12));
    writeFileSync(file, Buffer.concat([n, Buffer.from(await c.subtle.encrypt({ name: 'AES-GCM', iv: n }, key, clip))]));
  }
}
console.log('Done');
