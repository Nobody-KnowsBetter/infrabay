# InfraBay

A construction marketplace website for building a house: hire rated local workers by rating and hourly rate, book experts, buy materials, rent machines and book transport. Workers can register for jobs.

The workers, ratings and prices are sample data.

## Run it

The site is static and already built. From the project root:

```sh
python3 -m http.server 8766 --directory site
```

Then open http://localhost:8766.

## Change it

| Path | What it is |
|---|---|
| `site/index.html` | Page markup and every view |
| `site/app.js` | Catalogue, workers, filters, project totals and registration |
| `site/site.css` | All styles, light and dark |
| `site/intro.js` | Built file. Do not edit it by hand |
| `site/img/`, `site/art/` | Photos and drawings |
| `intro/src/` | React source for the animated home page |
| `intro/art.py` | Generates the drawings in `site/art/` |

Rebuild the home page after editing `intro/src/`:

```sh
cd intro
npm install
npm run build
```

Redraw the illustrations after editing `intro/art.py`:

```sh
cd intro
python3 art.py
```

## Saved data

Inside a Claude artifact, registrations, hire requests and ratings use the artifact's shared database. Anywhere else, the site has no server and keeps data only in the visitor's own browser.

## Credits

Photos are from Unsplash, and from Flickr and Wikimedia Commons under Creative Commons or public domain terms. Each one is credited under "Photo credits" in the site footer. Keep those credits if you reuse the photos.

Built with React, Framer Motion, Lenis and Vite. Fonts: Archivo and Inter Tight.
