const { chromium } = require('playwright');
const dir = __dirname;
(async () => {
  const b = await chromium.launch({ args:['--no-sandbox'] });
  const p = await b.newPage({ deviceScaleFactor: 1 });
  // five ways carousel
  await p.goto('file://'+dir+'/fiveways.html', { waitUntil:'networkidle' });
  await p.waitForTimeout(400);
  for (let i=1;i<=7;i++){ const el=await p.$('#s'+i); await el.screenshot({ path:dir+'/fiveways-'+i+'.png' }); }
  // og + favicon
  await p.goto('file://'+dir+'/brandmeta.html', { waitUntil:'networkidle' });
  await p.waitForTimeout(300);
  await (await p.$('#og')).screenshot({ path:dir+'/og-card.png' });
  await (await p.$('#fav')).screenshot({ path:dir+'/favsrc.png' });
  await b.close(); console.log('rendered');
})();
