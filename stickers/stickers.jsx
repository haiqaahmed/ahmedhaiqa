// Puts everything listed in banner.js on the rug as peelable, draggable stickers.
import { render, useEffect, useState } from 'react';
import StickerPeel from './StickerPeel.jsx';

const rug = document.querySelector('.rug-stickers');
const items = window.STICKERS || [];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const canPeel = !!document.createElement('canvas').getContext('webgl2');

const Stickers = () => {
  const [size, setSize] = useState([rug.clientWidth, rug.clientHeight]);
  useEffect(() => {
    const watch = new ResizeObserver(() => rug.clientWidth && setSize([rug.clientWidth, rug.clientHeight]));
    watch.observe(rug);
    return () => watch.disconnect();
  }, []);
  const [w, h] = size;
  if (!w) return null; // the Work section is hidden
  const fit = Math.min(1, Math.max(0.62, w / h / 2.2)); // smaller on phones, so they don't pile up
  return items.map(({ image, alt = '', x = 0.5, y = 0.5, size: tall = 0.4, ratio = 1, rotate = 0, finish = 'matte' }, i) => {
    const width = tall * fit * h * ratio;
    return canPeel ? (
      <StickerPeel
        key={i}
        imageSrc={image}
        width={width}
        rotate={rotate}
        initialPosition={{ x: (x - 0.5) * w, y: (y - 0.5) * h }}
        peelBackHoverPct={18}
        peelBackActivePct={34}
        curlRadius={11}
        finish={finish}
        backColor="#f7f1e6"
        lightingIntensity={0.35}
        swing={calm ? 0 : 1}
        role="img"
        aria-label={alt}
      />
    ) : (
      <img key={i} src={image} alt={alt} style={{ position: 'absolute', width, left: x * w, top: y * h, translate: '-50% -50%', rotate: `${rotate}deg` }} />
    );
  });
};

if (rug && items.length) render(<Stickers />, rug);
