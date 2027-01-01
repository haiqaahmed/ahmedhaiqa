# ahmedhaiqa

A blank website in plain HTML, CSS and JavaScript.

## Run it on your computer

In this folder, run one of these, then open http://localhost:8000

    python3 -m http.server 8000
    npx serve -l 8000

## Lore captions and photos

Everything is in the list at the top of `lore.js`, one line for each photo.

- **Captions:** replace `Your caption here` with your own words, up to about 45 letters. `''` means no caption.
- **Stickers:** `plate` is the caption's sticker and `stickers` are the two little ones. The choices are listed at the top of the file.
- **Photos:** put the file in `images/lore`, then change `photo`, `alt` (a short description) and `shape` (width divided by height).
- **Sound:** `LORE_VOLUME` turns the tabla up or down. `0` is silent.

## Add stickers to the footer rug

Put the picture in `images/stickers` and add a line to the list in `banner.js`. The notes at the top of that file explain each part.

## The SASC Waterloo case study

The page is `work/sasc-waterloo`. Its source is in `case-study`; after editing it, run `npm install && npm run build` there.

The Screenpond page is `work/screenpond`, and its videos and images are in `work/screenpond/media`. Its source is in `screenpond-case-study` (the words are in `src/screenpond/sections`, one file per section); after editing it, run `npm install && npm run build` there.

## The locked Scotiabank page

Write the page in `private/scotiabank.html`, then run `node lock.mjs "the password"`. Only the scrambled copy in `work/scotiabank` is uploaded. `node lock.mjs --open "the password"` gets the original back.
