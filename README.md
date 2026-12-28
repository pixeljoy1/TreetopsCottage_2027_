# Treetops Cottage website

Static site built with [Astro](https://astro.build), plain CSS and a little TypeScript.

    npm ci
    npm run dev      # local preview
    npm run build    # writes dist/

- `src/data/homes.ts`: the six homes
- `src/data/contact.ts`: phone, WhatsApp, email, map
- `src/data/photos.json`: every photograph, its sizes and its description
- `src/data/film.ts`: the home page banner film (a placeholder for now)
- `src/styles/global.css`: colours, type and spacing

Every room photograph is of the real place. Do not add rendered or altered rooms.
The site asks search engines to stay away until it is ready: see `src/layouts/Page.astro`.
