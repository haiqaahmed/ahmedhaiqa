// The four carrom facts as peelable stickers. carrom.js calls window.stickFact()
// after each pocketed coin; it sticks on the next fact and returns its words.
import { render } from 'react';
import StickerPeel from './StickerPeel.jsx';
import facts from './facts.json';
import one from './sticker-1.webp';
import two from './sticker-2.webp';
import three from './sticker-3.webp';
import four from './sticker-4.webp';

const images = [one, two, three, four];
const page = document.querySelector('.sticker-page'); // stickers can go anywhere on this
const spot = document.querySelector('.sticker-spot'); // where they first land
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const canPeel = !!document.createElement('canvas').getContext('webgl2');
const stuck = [];

// How far along the spot each sticker lands (0 is left, 1 is right), how far down, and its tilt.
const wide = [[0, 0, -4], [1 / 3, 8, 3], [2 / 3, 0, -3], [1, 8, 4]];
const narrow = [[0.1, 0, -4], [0.9, 14, 4], [0.2, 64, 3], [0.85, 78, -4]];

window.stickFact = () => {
  const i = stuck.length;
  if (i >= facts.length) return ''; // all four are already out
  const area = spot.getBoundingClientRect();
  const sheet = page.getBoundingClientRect();
  const row = area.width > 700;
  const [along, down, rotate] = (row ? wide : narrow)[i];
  const width = Math.min(250, area.width * (row ? 0.28 : 0.72));
  const x = area.left - sheet.left + along * (area.width - width) + width / 2;
  const y = area.top - sheet.top + down + width * 0.42;
  const label = `Sticker: ${facts[i].title} ${facts[i].text}`;
  stuck.push(
    canPeel ? (
      <StickerPeel
        key={i}
        imageSrc={images[i]}
        width={width}
        rotate={rotate}
        initialPosition={{ x: x - page.clientWidth / 2, y: y - page.clientHeight / 2 }}
        peelBackHoverPct={16}
        peelBackActivePct={36}
        curlRadius={11}
        finish="matte"
        backColor="#f7f1e6"
        lightingIntensity={0.35}
        shadowIntensity={0.55}
        friction={0.9}
        bounce={0.15}
        swing={calm ? 0 : 0.8}
        role="img"
        aria-label={label}
      />
    ) : (
      <img key={i} src={images[i]} alt={label} style={{ position: 'absolute', width, left: x - width / 2, top: y - width * 0.42, rotate: `${rotate}deg` }} />
    ),
  );
  render(<>{stuck}</>, page);
  return `${facts[i].title} ${facts[i].text}`;
};
