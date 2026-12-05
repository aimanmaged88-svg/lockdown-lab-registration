const { chromium } = require('playwright');
const dir = '/home/user/lockdown-lab-registration/halal-products/little-lanterns/content/grid';
(async () => {
  const b = await chromium.launch({ args:['--no-sandbox'] });
  const p = await b.newPage({ deviceScaleFactor: 1 });
  await p.goto('file://' + dir + '/brandmeta.html', { waitUntil:'networkidle' });
  await p.waitForTimeout(400);
  await (await p.$('#cov')).screenshot({ path: dir + '/gumroad-cover.png' });
  await b.close(); console.log('cover done');
})();
