// The things stuck on the footer rug. Later ones sit on top.
//   image   a PNG or WebP with a see-through background, in images/stickers
//   ratio   the picture's width divided by its height
//   size    how tall it is compared with the rug (0.4 is 40%)
//   x, y    where its middle starts: 0, 0 is the top left of the rug and 1, 1 the bottom right
//   rotate  tilt in degrees
//   finish  'matte', 'gloss' or 'holo'
//
// Example:
//   { image: 'images/stickers/chai.webp', alt: 'A cup of chai', ratio: 0.8, size: 0.45, x: 0.2, y: 0.5, rotate: -8 },
window.STICKERS = [
  { image: 'images/stickers/letters.webp', alt: 'Old letters tied with string', ratio: 1.237, size: 0.46, x: 0.13, y: 0.6, rotate: -4 },
  { image: 'images/stickers/bangles.webp', alt: 'Green glass bangles on a sheet of newspaper', ratio: 0.565, size: 0.84, x: 0.32, y: 0.5, rotate: -7 },
  { image: 'images/stickers/slanty.webp', alt: 'A bag of Kolson Slanty', ratio: 0.841, size: 0.66, x: 0.52, y: 0.45, rotate: 6 },
  { image: 'images/stickers/shezan.webp', alt: 'A box of Shezan mango juice', ratio: 0.928, size: 0.62, x: 0.8, y: 0.46, rotate: 5 },
  { image: 'images/stickers/price.webp', alt: 'A price sticker: Rs 1.50', ratio: 1.378, size: 0.25, x: 0.655, y: 0.72, rotate: 8 },
];
