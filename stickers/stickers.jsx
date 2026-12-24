// Puts everything listed in banner.js on the rug as peelable, draggable stickers.
import { render, useEffect, useState } from 'react';
import StickerPeel from './StickerPeel.jsx';

const rug = document.querySelector('.rug-stickers');
const items = window.STICKERS || [];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const canPeel = !!document.createElement('canvas').getContext('webgl2');

// The text box: shows on hover, stays with a sticker while you hold it, and goes when you let go.
const note = document.createElement('div');
note.className = 'sticker-note';
note.setAttribute('aria-hidden', 'true');
note.append(document.createElement('strong'), document.createElement('span'));
let shown = null; // the sticker it belongs to
const last = new Map();

const follow = (i, { x, y, reach, hover, held }) => {
  const before = last.get(i) || {};
  const done = (before.held && !held) || (before.done && hover && !held); // let go: hide until the next hover
  last.set(i, { held, done });
  if (!(held || hover) || done) {
    if (shown === i) {
      shown = null;
      note.classList.remove('is-open');
    }
    return;
  }
  if (shown !== i) {
    if (!held && shown !== null && last.get(shown)?.held) return; // another one is in your hand
    shown = i;
    note.children[0].textContent = items[i].name || '';
    note.children[1].textContent = items[i].info || '';
    note.classList.toggle('is-open', !!(items[i].name || items[i].info));
  }
  const half = note.offsetWidth / 2;
  const left = Math.min(Math.max(x, half), rug.clientWidth - half);
  const above = y - reach - 10 - note.offsetHeight;
  const top = above > -30 ? above : y + reach + 10; // underneath if there is no room on top
  note.style.transform = `translate(${left - half}px, ${top}px)`;
};

const Stickers = () => {
  const [size, setSize] = useState([rug.clientWidth, rug.clientHeight]);
  useEffect(() => {
    const watch = new ResizeObserver(() => rug.clientWidth && setSize([rug.clientWidth, rug.clientHeight]));
    watch.observe(rug);
    return () => watch.disconnect();
  }, []);
  const [w, h] = size;
  if (!w) return null; // the Work section is hidden
  const upright = w < h; // on phones
  const unit = upright ? w * 0.56 : h;
  return items.map(({ image, alt = '', x = 0.5, y = 0.5, size: tall = 0.4, ratio = 1, rotate = 0, finish = 'matte', phone }, i) => {
    const width = tall * unit * ratio;
    const [sx, sy] = (upright && phone) || [x, y];
    return canPeel ? (
      <StickerPeel
        key={`${i}${upright}`}
        imageSrc={image}
        width={width}
        rotate={rotate}
        initialPosition={{ x: (sx - 0.5) * w, y: (sy - 0.5) * h }}
        peelBackHoverPct={18}
        peelBackActivePct={34}
        curlRadius={11}
        finish={finish}
        backColor="#f7f1e6"
        lightingIntensity={0.35}
        swing={calm ? 0 : 1}
        onFrame={(at) => follow(i, at)}
        role="img"
        aria-label={alt}
      />
    ) : (
      <img key={`${i}${upright}`} src={image} alt={alt} style={{ position: 'absolute', width, left: sx * w, top: sy * h, translate: '-50% -50%', rotate: `${rotate}deg` }} />
    );
  });
};

if (rug && items.length) {
  render(<Stickers />, rug);
  rug.after(note);
}
