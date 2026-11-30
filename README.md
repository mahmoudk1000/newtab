# Startpage

A flat, minimal start page made for an elegant look and simplicity at the same time.
It replaces the browser new-tab page with a live clock, an editable quote, and
bookmark categories that are fully customizable (names, user-defined hex colors,
links) and saved locally in your browser.

## Project layout

```
├── manifest.json            # Firefox MV3 manifest (newtab override)
├── src/
│   ├── index.html           # Startpage markup
│   ├── style.css            # All styles (design tokens as CSS variables)
│   └── ts/                  # compiled with tsc into dist/js/ (native ES modules)
│       ├── main.ts          # App controller: state ownership + event wiring
│       ├── state.ts         # State types, defaults, localStorage persistence
│       ├── ui.ts            # Categories grid rendering (browse/customize modes)
│       ├── clock.ts         # Live clock + date line
│       ├── color.ts         # Hex color validation + readable text color
│       └── icons.ts         # Inline SVG icon strings
├── public/                  # binary assets, copied verbatim into dist/
│   ├── fonts/Iosevka-regular.ttf
│   └── images/icon.png      # Extension icon (add more sizes here + manifest)
├── scripts/
│   ├── clean.mjs            # Removes dist/
│   └── copy-assets.mjs      # Copies html/css/fonts/images/manifest into dist/
├── biome.json               # Biome lint + format configuration
└── tsconfig.json
```

The build compiles `src/ts/*.ts` with `tsc` into `dist/js/` (native ES modules,
no bundler) and copies `public/` next to them. `dist/` is the complete,
loadable extension — `web-ext` always runs against `--source-dir dist`.

The startpage is fully offline: the only web font is bundled locally
(`public/fonts/Iosevka-regular.ttf`, loaded via `@font-face`), and headline/body
text falls back to the system font stack.

## Features

- Live clock and date, editable quote, and real weather for a location you enter
- Bookmark categories with **user-defined hex accent colors** (color picker +
  hex field — no fixed palette)
- Add / edit / remove categories and links from the "Customize" mode
- Bookmark filter with a `/` keyboard shortcut
- Toggleable search bar, "Reset Defaults" — all stored in `localStorage`
- Ships with four empty category shells (General, Tech, Daily, Sonstige) and
  no default links

## Develop

1. Clone the repo
   ```
   git clone https://github.com/mahmoudk1000/startpage.git
   ```

2. Install dependencies (TypeScript + web-ext)
   ```
   npm install
   ```

3. Lint / format (Biome — `lint` checks, `format` fixes in place)
   ```
   npm run lint
   npm run format
   ```

4. Run the startpage in a live Firefox profile
   ```
   npm start
   ```

> On NixOS the flake dev shell already provides `biome`, `tsc` and `nodejs`,
> so `npm run lint` / `npm run build` work out of the box after `nix develop`.

## Pack as web-ext

Build the extension into `dist/` and produce an unpacked/xpi artifact:

```
npm run build:xpi
```

Sign and upload (needs a [Mozilla API key](https://addons.mozilla.org/en-US/developers/)):

```
export FIREFOX_JWT_ISSUER="YOUR_API_KEY"
export FIREFOX_JWT_SECRET="YOUR_API_SECRET"
npm run sign
```

The GitHub release workflow does the same automatically on push to `main`
(`npm ci` → `npm run build` → `web-ext sign --source-dir dist`).

## Credits

- Design based on the "H O M E — Browser Startpage" concept (Stitch export)
