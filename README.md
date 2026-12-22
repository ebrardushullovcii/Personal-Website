# Personal website

Source of [ebrar-dushullovci.netlify.app](https://ebrar-dushullovci.netlify.app): my portfolio site, generated from one content file by a small custom JavaScript build, with a separately reviewed resume PDF.

![The last stop of the homepage: a log cabin in snowy woods at sunrise, with a charcoal grill, me and my dog in front of it and my car parked beside it](.github/images/portfolio-preview.png)

_The homepage in December 2026. [Open the website](https://ebrar-dushullovci.netlify.app)._

## How it is built

There is no frontend framework. Content lives in `data.js`; `site.js` and `lib/html.js` render it. The static build writes the root `index.html` and deployable `dist/` folder. Netlify builds and publishes `main`.

The front page is `designs/story/`, one trip with eleven stops. Scrolling moves it along the line: a train through the working years, an electric scooter out of the tunnel after hours, then a car through the Alps to a cabin in the woods. At a stop, scrolling makes time pass instead, so the whole trip is one day, from before sunrise to the next sunrise, and each stop has a small working model of what was built there.

- `render.js` holds the stops, their words and the sentences in between
- `train.js`, `scooter.js`, `seal.js`, `drivein.js`, `grill.js` and `snow.js` draw the things in the scene at build time, as SVG, from measurements of the real ones
- `cabin.js` and `woods.js` do the same for the cabin and its trees, which `scripts/draw-ending.mjs` saves as pictures; `clearing.js` puts them together
- `client/world.js` is the landscape: a WebGL shader without a single image, `client/ride.js` turns scroll position into place, light and vehicle, `client/exhibits.js` runs the models at the stops, `client/ace.js` plays along with the clip at ClipVault

With reduced motion, without JavaScript, or on a phone held sideways, the same stops are stacked, with three stills from the trip. The complete, plain page is `site.js`, published at `/facts/`.

Fonts, images and icons are served from the site itself. Only the product clips and films come from a media host.

The small avatar that lives on the page is `companion.js`. He only stands on things that exist (a card, a ledge, the scroll rail), never crosses text, and holds still for visitors who prefer reduced motion. His poses are separate drawings, packed into one sprite sheet by `scripts/make-companion-sheet.mjs`.

The root `index.html` is generated build output; edit its source files instead. [.gitattributes](.gitattributes) marks that file as generated for GitHub's language statistics.

## Building from source

Use Node.js/npm for the static build. The local development server also needs Python 3. The optional social-image renderer needs Chrome or Chromium; set `CHROME_PATH` if the browser is not auto-detected.

```bash
npm install
npm run build   # generate index.html and dist/
npm run dev     # build, then serve dist/ on http://127.0.0.1:4173
```

The development server also has two pages that are never published: `/__lab` plays every avatar move on the real page, and `/__compare` puts the local build next to the live site.

The public resume is maintained separately. Replace `assets/resume/Ebrar-Dushullovci-Resume.pdf` only with a newly reviewed public PDF, then rebuild. The old resume commands are retired and cannot overwrite the PDF.

## Checks

`npm run check` checks the built site: local references in HTML/CSS, private contact details, source files that must not appear in `dist/`, duplicate ids, reduced-motion and no-JavaScript content, third-party fonts, that every surface the avatar uses is on the page, and that the published resume matches its source. It does not inspect image contents or repository history.

## Documentation

- [Build script](scripts/build-static.mjs)
- [Public resume](assets/resume/Ebrar-Dushullovci-Resume.pdf)
- [Built-site checks](scripts/check-site.mjs)
- [Avatar](companion.js)

## Contributing

Update content in `data.js` and rendering in the source templates. Keep generated files aligned with source changes, and follow the repository rules in [AGENTS.md](AGENTS.md).
