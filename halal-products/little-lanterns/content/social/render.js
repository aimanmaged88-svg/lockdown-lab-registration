const { chromium } = require('playwright');
const dir = '/home/user/lockdown-lab-registration/halal-products/little-lanterns/content/social';
(async () => {
  const b = await chromium.launch({ args: ['--no-sandbox'] });
  const p = await b.newPage({ deviceScaleFactor: 1 });
  await p.goto('file://' + dir + '/social.html', { waitUntil: 'networkidle' });
  await p.waitForTimeout(500);
  const ids = ['icon','iconR','s1','s2','s3','s4','s5','s6'];
  for (const id of ids) {
    const el = await p.$('#' + id);
    const name = id === 'icon' ? 'profile-icon' : id === 'iconR' ? 'profile-icon-round' : 'carousel-' + id;
    await el.screenshot({ path: dir + '/' + name + '.png' });
  }
  await b.close();
  console.log('rendered', ids.length, 'images');
})();
