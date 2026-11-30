# Newtab

A flat, minimal start page for the browser new tab: live clock, editable quote,
real weather, and bookmark categories with user-defined hex colors.
Everything is saved locally in your browser.

## Features

- Live clock and date, editable quote, real weather for a location you enter
- Search bar (DuckDuckGo or Google) plus bookmark filter (`/` to focus)
- Bookmark categories: user-defined hex colors, drag to reorder, add/delete
- Customizable theme (background, surface, text, accent) with dark/light mode
- Adjustable content width and categories per row
- Fully offline except for weather lookups

## Develop

```
npm install
npm start
```

`npm start` builds the extension and runs it in a live Firefox profile.
Lint and format with Biome: `npm run lint`, `npm run format`.

## Build and sign

```
npm run build:xpi
```

produces the artifact in `web-ext-artifacts/`. To sign and upload to Firefox
(needs a [Mozilla API key](https://addons.mozilla.org/en-US/developers/)):

```
export FIREFOX_JWT_ISSUER="YOUR_API_KEY"
export FIREFOX_JWT_SECRET="YOUR_API_SECRET"
npm run sign
```

The GitHub release workflow does this automatically on push to `main`.

## Layout

- `src/` — `index.html`, `style.css`, and TypeScript modules in `src/ts/`
- `public/` — binary assets (fonts, images)
- `dist/` — built, loadable extension (TypeScript compiles to native ES
  modules with `tsc`, no bundler); `web-ext` always runs against `--source-dir dist`
