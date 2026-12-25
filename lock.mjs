// Scrambles private/scotiabank.html into work/scotiabank/locked.js so it can only be read with the password.
// Run it after editing that file:   node lock.mjs "the password"
// Capital letters, spaces and punctuation in the password don't matter.
// The private folder is never uploaded. Lost it?   node lock.mjs --open "the password"   writes it back.
import { webcrypto as c } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const back = process.argv[2] === '--open';
const word = (process.argv[back ? 3 : 2] || '').toLowerCase().replace(/[^a-z0-9]/g, '');
if (!word) { console.error('Add the password, like: node lock.mjs "the password"'); process.exit(1); }
const out = 'work/scotiabank/locked.js', src = 'private/scotiabank.html', rounds = 600000;
const b64 = (b) => Buffer.from(b).toString('base64');
const derive = async (salt, n) => c.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: n }, await c.subtle.importKey('raw', new TextEncoder().encode(word), 'PBKDF2', false, ['deriveKey']), { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
if (back) {
  const l = JSON.parse(readFileSync(out, 'utf8').replace(/^window\.LOCKED = |;\s*$/g, ''));
  const page = await c.subtle.decrypt({ name: 'AES-GCM', iv: Buffer.from(l.iv, 'base64') }, await derive(Buffer.from(l.salt, 'base64'), l.rounds), Buffer.from(l.data, 'base64'));
  mkdirSync('private', { recursive: true });
  writeFileSync(src, Buffer.from(page));
} else {
  const salt = c.getRandomValues(new Uint8Array(16)), iv = c.getRandomValues(new Uint8Array(12));
  const data = await c.subtle.encrypt({ name: 'AES-GCM', iv }, await derive(salt, rounds), readFileSync(src));
  writeFileSync(out, `window.LOCKED = ${JSON.stringify({ rounds, salt: b64(salt), iv: b64(iv), data: b64(data) })};\n`);
}
console.log('Done');
