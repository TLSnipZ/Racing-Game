// Bundle a self-contained offline page. The Pages build and its dist/ stay separate.
import { copyFile, readFile, mkdir, writeFile } from 'node:fs/promises';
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
const display = (await readFile(root + '/fonts/display.woff')).toString('base64');
const css = (await readFile(root + '/style.css', 'utf8'))
  .replace('./fonts/display.woff', 'data:font/woff;base64,' + display);
const page = (await readFile(root + '/index.html', 'utf8'))
  .replace('<link rel="stylesheet" href="./style.css">', () => `<style>${css}</style>`)
  .replace('<script type="module" src="./main.ts"></script>', () => `<script>${js}</script>`);
await mkdir(root + '/dist', { recursive: true });
await writeFile(root + '/dist/index.html', page);
console.log('Local start: node drag-lab/dist/start.cjs');
await import('./board.mjs');
await copyFile(root + '/start.cjs', root + '/dist/start.cjs');
const cmd = await readFile(root + '/Start.cmd', 'utf8');
await writeFile(root + '/dist/Start.cmd', cmd.replace(/\r?\n/g, '\r\n'));
await copyFile(root + '/fonts/LICENSE.txt', root + '/dist/FONT-LICENSE.txt');
