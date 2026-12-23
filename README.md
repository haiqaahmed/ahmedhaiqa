# ahmedhaiqa

A blank website in plain HTML, CSS and JavaScript.

## Run it on your computer

In this folder, run one of these, then open http://localhost:8000

    python3 -m http.server 8000
    npx serve -l 8000

## Add photos to Lore

1. Put your photos in `images/lore`.
2. In `lore.js`, find the matching line in the list at the top and add the file and a short description, for example:

       { kind: 'wide', x: 8, y: 0.57, tilt: 2, image: 'images/lore/beach.jpg', alt: 'Friends at the beach', magnet: true },

Lines without an `image` show a coloured placeholder. Notes and tickets use `text` instead.
