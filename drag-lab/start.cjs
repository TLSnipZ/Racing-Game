// Local, dependency-free server for the two self-contained pages.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const host = '127.0.0.1';
const port = 4176;
const base = 'http://' + host + ':' + port + '/';
const game = fs.readFileSync(path.join(__dirname, 'index.html'));
const board = fs.readFileSync(path.join(__dirname, 'compare.html'));

const server = http.createServer((request, response) => {
  const name = request.url.split('?')[0];
  const body = name === '/' || name === '/index.html' ? game : name === '/compare.html' ? board : null;
  if (!body || request.headers.host !== host + ':' + port || request.method !== 'GET') {
    response.writeHead(404).end();
    return;
  }
  response.writeHead(200, {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  response.end(body);
});
server.on('error', error => {
  console.error(error.code === 'EADDRINUSE'
    ? 'Port 4176 ist belegt. Alten Testserver beenden und erneut starten.'
    : error.message);
  process.exitCode = 1;
});
server.listen(port, host, () => {
  console.log('KAGEHAMA DRAG-007B\nNormal    ' + base + '\nDemo      ' + base + '?demo=1\n\nIm Browser oeffnen. Strg+C beendet den Server.');
});
