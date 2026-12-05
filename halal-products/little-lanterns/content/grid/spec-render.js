const { chromium } = require('playwright');
const dir = __dirname;
(async () => {
  const b = await chromium.launch({ args:['--no-sandbox'] });
  const p = await b.newPage({ deviceScaleFactor: 1 });
  await p.goto('file://'+dir+'/specimen.html', { waitUntil:'networkidle' });
  await p.waitForTimeout(500);
  for (let i=1;i<=5;i++){ const el=await p.$('#p'+i); await el.screenshot({ path:dir+'/spec-'+i+'.png' }); }
  await b.close(); console.log('ok');
})();
