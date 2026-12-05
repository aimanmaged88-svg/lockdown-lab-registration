const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--no-sandbox'] });
  const p = await b.newPage();
  await p.goto('file://' + __dirname + '/pack.html', { waitUntil: 'networkidle' });
  await p.waitForTimeout(1500); // let maze/wordsearch/tracker generators finish
  const pages = await p.evaluate(() => document.querySelectorAll('.page').length);
  await p.pdf({
    path: __dirname + '/Little-Lanterns-Ramadan-Activity-Pack.pdf',
    printBackground: true,
    preferCSSPageSize: true
  });
  await b.close();
  console.log('sections in HTML:', pages);
  console.log('PDF written');
})();
