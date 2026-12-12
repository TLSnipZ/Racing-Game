// Bundle a self-contained offline page. The Pages build and its dist/ stay separate.
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { build } from 'vite';

const root = 'drag-lab';
const result = await build({
  configFile: false, root,
  build: {
    write: false,
    lib: { entry: 'main.ts', name: 'DragLab', formats: ['iife'] },
  },
});
const { output } = Array.isArray(result) ? result[0] : result;
const js = output.find(item => item.type === 'chunk').code;
const css = await readFile(root + '/style.css', 'utf8');
const page = (await readFile(root + '/index.html', 'utf8'))
  .replace('<link rel="stylesheet" href="./style.css">', () => `<style>${css}</style>`)
  .replace('<script type="module" src="./main.ts"></script>', () => `<script>${js}</script>`);
await mkdir(root + '/dist', { recursive: true });
await writeFile(root + '/dist/index.html', page);
console.log('Open drag-lab/dist/index.html');
await import('./board.mjs');
