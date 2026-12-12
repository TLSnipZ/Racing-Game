// Run after drag:build. Use the same distribution encoding as DRAG-005B.
const fs = require('node:fs');
const sharp = require('sharp'); // 0.35.5
const assert = require('node:assert/strict');

(async () => {
  let page = fs.readFileSync('drag-lab/dist/index.html', 'utf8');
  for (const [url, b64] of page.matchAll(/data:image\/png;base64,([A-Za-z0-9+/=]+)/g)) {
    const bytes = await sharp(Buffer.from(b64, 'base64')).webp({quality:97, alphaQuality:100}).toBuffer();
    page = page.replace(url, 'data:image/webp;base64,' + bytes.toString('base64'));
  }
  const license = fs.readFileSync('drag-lab/fonts/LICENSE.txt','utf8');
  assert(!license.includes('-->'));
  page = page.replace('</head>',`<style>#home:not([hidden])::after{content:"DRAG-005E · Preview · Tora 85 rear design pending review";display:block;font:12px/1.5 Arial;color:#b8c5d1;padding-block:6px 16px}</style>
<!--
${license}
-->
</head>`);
  assert(!/sourceMappingURL|\/workspace\/|\.env|ghp_|github_pat_|kagehama:save|data:image\/png|PRIVATE KEY/.test(page));
  fs.mkdirSync('drag-lab/dist/pages', {recursive:true});
  fs.writeFileSync('drag-lab/dist/pages/index.html', page);
})();
