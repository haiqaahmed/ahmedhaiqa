// The things stuck on the rug. Later ones sit on top.
//   image   a PNG or WebP with a see-through background, in images/stickers
//   info    what the little text box says
//   ratio   the picture's width divided by its height
//   size    how tall it is compared with the rug (0.4 is 40%)
//   x, y    where its middle starts: 0, 0 is the top left of the rug and 1, 1 the bottom right
//   phone   the same x and y for phones, where the rug stands upright
//   home    the same x and y for the squarer rug under the intro on the home page
//   short   the same again, for when that rug has less room and is wider than tall
//   rotate  tilt in degrees
//   finish  'matte', 'gloss' or 'holo'
window.STICKERS = [
  { image: 'images/stickers/vinyl.webp', info: 'mother', alt: 'Lana Del Rey’s Blue Banisters on red vinyl', ratio: 1.0, size: 0.37, x: 0.08, y: 0.73, phone: [0.2, 0.545], home: [0.6, 0.665], short: [0.125, 0.77], rotate: -10 },
  { image: 'images/stickers/pyramids.webp', info: 'Frank Ocean, from channel ORANGE, 2012.', alt: 'A poster for Pyramids by Frank Ocean', ratio: 0.684, size: 0.43, x: 0.195, y: 0.28, phone: [0.5, 0.14], home: [0.15, 0.17], short: [0.12, 0.26], rotate: 4 },
  { image: 'images/stickers/cookies.webp', info: 'never cookies, always thread ;(', alt: 'A tin of butter cookies', ratio: 1.139, size: 0.35, x: 0.2, y: 0.77, phone: [0.2, 0.735], home: [0.17, 0.67], short: [0.32, 0.81], rotate: -4 },
  { image: 'images/stickers/bangles.webp', info: 'Churiyan, wrapped in newspaper.', alt: 'Green glass bangles on a sheet of newspaper', ratio: 0.565, size: 0.55, x: 0.305, y: 0.4, phone: [0.17, 0.33], home: [0.37, 0.4], short: [0.285, 0.36], rotate: -8 },
  { image: 'images/stickers/figma.webp', info: 'where I brain vomit before building', alt: 'The Figma logo', ratio: 0.695, size: 0.27, x: 0.388, y: 0.22, phone: [0.41, 0.3], home: [0.4, 0.13], short: [0.43, 0.2], rotate: 7 },
  { image: 'images/stickers/palette.webp', info: 'Careful, still wet.', alt: 'A paint palette', ratio: 0.992, size: 0.37, x: 0.425, y: 0.7, phone: [0.3, 0.89], home: [0.37, 0.855], short: [0.5, 0.8], rotate: 0 },
  { image: 'images/stickers/wizard.webp', info: 'helped me build this website', alt: 'Claude as a winking pixel wizard with a wand', ratio: 1.156, size: 0.32, x: 0.55, y: 0.77, phone: [0.47, 0.715], home: [0.61, 0.4], short: [0.465, 0.49], rotate: -5 },
  { image: 'images/stickers/coffee.webp', info: 'Let the grounds settle before you sip.', alt: 'Turkish coffee in a patterned cup and saucer', ratio: 1.013, size: 0.35, x: 0.607, y: 0.29, phone: [0.43, 0.505], home: [0.645, 0.15], short: [0.595, 0.21], rotate: -20 },
  { image: 'images/stickers/roohafza.webp', info: 'milk>water', alt: 'A bottle of Rooh Afza', ratio: 0.298, size: 0.68, x: 0.682, y: 0.57, phone: [0.87, 0.5], home: [0.87, 0.49], short: [0.665, 0.62], rotate: 8 },
  { image: 'images/stickers/screenpond.webp', info: 'mother, sister, and CEO!!', alt: 'The Screenpond logo', ratio: 0.822, size: 0.32, x: 0.768, y: 0.24, phone: [0.72, 0.735], home: [0.87, 0.16], short: [0.785, 0.2], rotate: -8 },
  { image: 'images/stickers/shezan.webp', info: 'A Pakistani lunchbox classic.', alt: 'A box of Shezan mango juice', ratio: 0.928, size: 0.39, x: 0.91, y: 0.7, phone: [0.66, 0.895], home: [0.81, 0.855], short: [0.86, 0.79], rotate: 5 },
  { image: 'images/stickers/hibiscus.webp', info: 'A hibiscus, or gurhal in Urdu.', alt: 'A pink hibiscus flower', ratio: 1.025, size: 0.35, x: 0.88, y: 0.25, phone: [0.8, 0.12], home: [0.14, 0.43], short: [0.855, 0.475], rotate: 8 },
];

// On the home page the rug lies under the intro. On the other pages, and on phones, it is in the footer.
(() => {
  const rug = document.querySelector('.rug'), footer = document.querySelector('.footer'), spot = document.querySelector('.rug-spot');
  const wide = matchMedia('(min-width: 761px)');
  const lay = () => {
    const home = wide.matches && !spot.closest('section').hidden;
    if (home && rug.parentNode !== spot) spot.append(rug);
    if (!home && rug.parentNode !== footer) footer.prepend(rug);
  };
  addEventListener('hashchange', lay);
  wide.addEventListener('change', lay);
  lay();
})();
