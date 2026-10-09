const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.HOME + '/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome' });
  for (const [w, h, sf, n] of [[390, 844, 2, 'j-m'], [1440, 900, 1, 'j-d']]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: sf });
    await p.goto('http://localhost:8793/#taller', { waitUntil: 'networkidle' }); await p.waitForTimeout(600);
    await p.evaluate(() => lenis.scrollTo(1400, { immediate: true })); await p.waitForTimeout(900);
    console.log(n, await p.evaluate(() => { const t = document.querySelector('.top').getBoundingClientRect(), m = document.querySelector('.mini').getBoundingClientRect(); return { finTop: t.bottom, inicioMini: m.top, hueco: +(m.top - t.bottom).toFixed(2), linea: getComputedStyle(document.querySelector('.top')).borderBottomColor }; }));
    await p.screenshot({ path: require('path').join(__dirname, 'capturas') + '/' + n + '.png', clip: { x: 0, y: 0, width: w, height: 260 } });
    await p.close();
  }
  await b.close();
})();
