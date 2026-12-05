const { chromium } = require('playwright');
const dir = __dirname;
(async () => {
  const b = await chromium.launch({ args: ['--no-sandbox'] });
  const p = await b.newPage({ deviceScaleFactor: 1 });
  await p.goto('file://' + dir + '/grid.html', { waitUntil: 'networkidle' });
  await p.waitForTimeout(500);
  for (let i = 1; i <= 9; i++) {
    const el = await p.$('#t' + i);
    await el.screenshot({ path: dir + '/post-' + i + '.png' });
  }
  await b.close();
  console.log('rendered 9 tiles');
})();
