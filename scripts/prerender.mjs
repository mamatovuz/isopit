/**
 * Injects the pre-rendered first screen into dist/index.html.
 * Runs after `vite build` and `vite build --ssr src/entry-prerender.tsx`.
 */
import { readFile, rm, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const SSR_DIR = '.prerender';
const HTML = 'dist/index.html';
const SLOT = '<div id="root"></div>';

const { render } = await import(pathToFileURL(`${SSR_DIR}/entry-prerender.js`).href);
const html = await readFile(HTML, 'utf8');
if (!html.includes(SLOT)) throw new Error(`${HTML}: ${SLOT} not found`);

const app = render();
await writeFile(HTML, html.replace(SLOT, `<div id="root">${app}</div>`));
await rm(SSR_DIR, { recursive: true, force: true });
console.log(`prerendered first screen into ${HTML} (${(app.length / 1024).toFixed(1)} kB)`);
