const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
test('HF4 shows the catalog without a timed splash, preserving the retry path', () => {
  const html = fs.readFileSync('web/index.html','utf8');
  assert.match(html,/visual-preview-12\.css">\s*<link rel="stylesheet" href="\.\/splash-stable-073\.css"/);
  const css = fs.readFileSync('web/splash-stable-073.css','utf8');
  assert.match(css,/\.startup-screen,[\s\S]*?display: none !important/);
  assert.doesNotMatch(css,/\d+ms|@keyframes/);
  assert.match(html,/startupRetry/);
});
