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
  { image: 'images/stickers/letters.webp', alt: 'Old letters tied with string', ratio: 1.237, size: 0.33, x: 0.1, y: 0.36, rotate: -6 },
  { image: 'images/stickers/cookies.webp', alt: 'A tin of butter cookies', ratio: 1.139, size: 0.38, x: 0.2, y: 0.7, rotate: -4 },
  { image: 'images/stickers/bangles.webp', alt: 'Green glass bangles on a sheet of newspaper', ratio: 0.565, size: 0.58, x: 0.32, y: 0.42, rotate: -8 },
  { image: 'images/stickers/price.webp', alt: 'A price sticker: Rs 1.50', ratio: 1.378, size: 0.17, x: 0.415, y: 0.76, rotate: -3 },
  { image: 'images/stickers/slanty.webp', alt: 'A bag of Kolson Slanty', ratio: 0.841, size: 0.45, x: 0.52, y: 0.36, rotate: 6 },
  { image: 'images/stickers/roohafza.webp', alt: 'A bottle of Rooh Afza', ratio: 0.298, size: 0.72, x: 0.67, y: 0.52, rotate: 9 },
  { image: 'images/stickers/shezan.webp', alt: 'A box of Shezan mango juice', ratio: 0.928, size: 0.42, x: 0.835, y: 0.66, rotate: 5 },
  { image: 'images/stickers/hibiscus.webp', alt: 'A pink hibiscus flower', ratio: 1.025, size: 0.36, x: 0.915, y: 0.27, rotate: 8 },
  { image: 'images/stickers/wizard.webp', alt: 'A winking pixel wizard with a wand', ratio: 1.156, size: 0.33, x: 0.545, y: 0.77, rotate: -5 },
  { image: 'images/stickers/screenpond.webp', alt: 'The Screenpond logo', ratio: 0.822, size: 0.34, x: 0.772, y: 0.25, rotate: -8 },
  { image: 'images/stickers/figma.webp', alt: 'The Figma logo', ratio: 0.695, size: 0.29, x: 0.424, y: 0.29, rotate: 7 },
  { image: 'images/stickers/pyramids.webp', alt: 'A poster for Pyramids by Frank Ocean', ratio: 0.684, size: 0.44, x: 0.217, y: 0.29, rotate: 4 },
];
