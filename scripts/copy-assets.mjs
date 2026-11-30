/**
 * Copy the static parts into dist/ next to the compiled TypeScript output,
 * so `dist/` is a complete, loadable extension.
 *
 * - `public/` (fonts, images) ships verbatim and is copied as-is.
 * - `src/index.html` and `src/style.css` are copied to the dist root.
 * - `manifest.json` lives in the repo root.
 */
import { cpSync, mkdirSync } from 'node:fs';

mkdirSync('dist', { recursive: true });

cpSync('public', 'dist', { recursive: true });
cpSync('src/index.html', 'dist/index.html');
cpSync('src/style.css', 'dist/style.css');
cpSync('manifest.json', 'dist/manifest.json');

console.log('Copied static assets into dist/');
