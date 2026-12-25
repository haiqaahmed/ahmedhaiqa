# ahmedhaiqa

A blank website in plain HTML, CSS and JavaScript.

## Run it on your computer

In this folder, run one of these, then open http://localhost:8000

    python3 -m http.server 8000
    npx serve -l 8000

## Add photos to Lore

1. Put your photos in `images/lore`.
2. In `lore.js`, find the matching line in the list at the top and add the file and a short description, for example:

       { kind: 'wide', x: 8, y: 0.52, tilt: 2, image: 'images/lore/beach.jpg', alt: 'Friends at the beach' },

Lines without an `image` show a coloured placeholder.

## Add stickers to the footer rug

Put the picture in `images/stickers` and add a line to the list in `banner.js`. The notes at the top of that file explain each part.

## The SASC Waterloo case study

The page is `work/sasc-waterloo`. Its source is in `case-study`; after editing it, run `npm install && npm run build` there.

## The locked Scotiabank page

Write the page in `private/scotiabank.html`, then run `node lock.mjs "the password"`. Only the scrambled copy in `work/scotiabank` is uploaded. `node lock.mjs --open "the password"` gets the original back.
