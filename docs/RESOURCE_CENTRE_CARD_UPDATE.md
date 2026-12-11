# Resource Centre card update

## What changed
- Resource cards now lead with a 16:9 artwork/thumbnail, followed by title and description.
- The file-type and resource-category labels sit over the image.
- View and Download actions stay in a fixed two-column row inside each card.
- Page-count, download-count, and similar metadata labels are not displayed on member cards.
- The Featured Toolkit banner now appears directly below the page heading and above the category tabs/search controls.
- Desktop resource cards use three columns to give descriptions and actions comfortable width; smaller screens use two columns and mobile uses one.

## Artwork
The PBT-supplied artwork is now stored in the backend `assets/resources/` directory and served at `/assets/resources/`. Seeded resources persist their image path in MongoDB `thumbnailUrl`; the frontend also normalizes legacy `/resources/*` values during rollout.

If the seed data is re-run, it will update the existing resource thumbnail URLs. Newly-created admin resources can continue to use their own optional `thumbnailUrl`.


## Artwork source update

The PBT-supplied artwork for the first 33 artwork seed-resource script is now stored in the frontend public folder  `public/resources/` directory and served at `/assets`. Seeded resources persist their image path in MongoDB `thumbnailUrl` The member app accepts absolute HTTPS image URLs (including Bunny CDN) and backend-relative asset paths through the Next.js rewrite. Admin uploads are sent to the backend thumbnail endpoint and stored by the configured backend storage provider.
