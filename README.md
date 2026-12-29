# Treetops Cottage website

Static site built with [Astro](https://astro.build), plain CSS and a little TypeScript.

    npm ci
    npm run dev      # local preview
    npm run build    # writes dist/

- `src/data/homes.ts`: the six homes, and the words and photos on their pages (the Penthouse and Corner House have pages of their own in `src/pages`)
- `src/data/sky.ts`: the night sky gallery
- `public/brochures/`: the PDF brochures. To replace one, keep its file name
- `src/data/contact.ts`: phone, WhatsApp, email, map, and the UpNorth address
- `src/data/places.ts`: the names and icons of the sections, shared by the home page list and the menu
- `src/data/life.ts`: words of the Treetops Life magazine (`src/pages/treetops-life.astro`)
- `src/data/photos.json`: every photograph, its sizes and its description
- `src/data/film.ts`: the home page banner film (a placeholder for now)
- `src/styles/global.css`: colours, type and spacing

Every photograph of the six homes is of the real place. Do not add rendered or altered rooms.
The Glasshouse pictures are architectural visualisations and are labelled so. Say nothing about its status or dates unless Joydeep Mitra approves the words.

Type: Noto Serif Display, Newsreader and Outfit (SIL Open Font License). Icons: Phosphor, light weight (MIT).
The site asks search engines to stay away until it is ready: see `src/layouts/Page.astro`.

Photographs by Joydeep Mitra are credited with that full name.
