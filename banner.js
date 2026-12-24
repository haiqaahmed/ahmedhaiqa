// The things stuck on the footer rug. Later ones sit on top.
//   image   a PNG or WebP with a see-through background, in images/stickers
//   name, info  what the little text box says
//   ratio   the picture's width divided by its height
//   size    how tall it is compared with the rug (0.4 is 40%)
//   x, y    where its middle starts: 0, 0 is the top left of the rug and 1, 1 the bottom right
//   phone   the same x and y for phones, where the rug stands upright
//   rotate  tilt in degrees
//   finish  'matte', 'gloss' or 'holo'
window.STICKERS = [
  { image: 'images/stickers/letters.webp', name: 'Old letters', info: 'A bundle tied up with string.', alt: 'Old letters tied with string', ratio: 1.237, size: 0.3, x: 0.085, y: 0.27, phone: [0.2, 0.115], rotate: -6 },
  { image: 'images/stickers/vinyl.webp', name: 'Blue Banisters', info: 'Lana Del Rey, 2021. On red vinyl.', alt: 'Lana Del Rey’s Blue Banisters on red vinyl', ratio: 1.0, size: 0.37, x: 0.08, y: 0.73, phone: [0.2, 0.545], rotate: -10 },
  { image: 'images/stickers/pyramids.webp', name: 'Pyramids', info: 'Frank Ocean, from channel ORANGE, 2012.', alt: 'A poster for Pyramids by Frank Ocean', ratio: 0.684, size: 0.43, x: 0.195, y: 0.28, phone: [0.5, 0.14], rotate: 4 },
  { image: 'images/stickers/cookies.webp', name: 'Butter cookies', info: 'A tin that may or may not hold sewing supplies.', alt: 'A tin of butter cookies', ratio: 1.139, size: 0.35, x: 0.2, y: 0.77, phone: [0.2, 0.735], rotate: -4 },
  { image: 'images/stickers/bangles.webp', name: 'Glass bangles', info: 'Churiyan, wrapped in newspaper.', alt: 'Green glass bangles on a sheet of newspaper', ratio: 0.565, size: 0.55, x: 0.305, y: 0.4, phone: [0.17, 0.33], rotate: -8 },
  { image: 'images/stickers/price.webp', name: 'Price sticker', info: 'R$ 1,50. A bargain.', alt: 'A price sticker: R$ 1,50', ratio: 1.378, size: 0.15, x: 0.325, y: 0.85, phone: [0.87, 0.27], rotate: -3 },
  { image: 'images/stickers/figma.webp', name: 'Figma', info: 'Where the designs happen.', alt: 'The Figma logo', ratio: 0.695, size: 0.27, x: 0.388, y: 0.22, phone: [0.41, 0.3], rotate: 7 },
  { image: 'images/stickers/palette.webp', name: 'Paint palette', info: 'Careful, still wet.', alt: 'A paint palette', ratio: 0.992, size: 0.37, x: 0.425, y: 0.7, phone: [0.3, 0.89], rotate: 0 },
  { image: 'images/stickers/slanty.webp', name: 'Slanty', info: 'A crunchy Pakistani snack by Kolson.', alt: 'A bag of Kolson Slanty', ratio: 0.841, size: 0.43, x: 0.49, y: 0.28, phone: [0.64, 0.325], rotate: 6 },
  { image: 'images/stickers/wizard.webp', name: 'Pixel wizard', info: 'Hold on to him, he casts spells.', alt: 'A winking pixel wizard with a wand', ratio: 1.156, size: 0.32, x: 0.55, y: 0.77, phone: [0.47, 0.715], rotate: -5 },
  { image: 'images/stickers/coffee.webp', name: 'Turkish coffee', info: 'Let the grounds settle before you sip.', alt: 'Turkish coffee in a patterned cup and saucer', ratio: 1.013, size: 0.35, x: 0.607, y: 0.29, phone: [0.43, 0.505], rotate: -20 },
  { image: 'images/stickers/roohafza.webp', name: 'Rooh Afza', info: 'Rose syrup for cold milk or water.', alt: 'A bottle of Rooh Afza', ratio: 0.298, size: 0.68, x: 0.682, y: 0.57, phone: [0.87, 0.5], rotate: 8 },
  { image: 'images/stickers/screenpond.webp', name: 'Screenpond', info: 'Reimagining how designers discover inspiration.', alt: 'The Screenpond logo', ratio: 0.822, size: 0.32, x: 0.768, y: 0.24, phone: [0.72, 0.735], rotate: -8 },
  { image: 'images/stickers/evil-eye.webp', name: 'Nazar', info: 'A charm to keep the evil eye away.', alt: 'A blue evil eye plate', ratio: 1.022, size: 0.35, x: 0.787, y: 0.72, phone: [0.66, 0.525], rotate: 0 },
  { image: 'images/stickers/shezan.webp', name: 'Shezan mango', info: 'A Pakistani lunchbox classic.', alt: 'A box of Shezan mango juice', ratio: 0.928, size: 0.39, x: 0.91, y: 0.7, phone: [0.66, 0.895], rotate: 5 },
  { image: 'images/stickers/hibiscus.webp', name: 'Hibiscus', info: 'Gurhal in Urdu.', alt: 'A pink hibiscus flower', ratio: 1.025, size: 0.35, x: 0.88, y: 0.25, phone: [0.8, 0.12], rotate: 8 },
];
