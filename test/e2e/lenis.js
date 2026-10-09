const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.HOME + '/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome' });
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8793/#taller', { waitUntil: 'networkidle' });
  console.log('lenis:', await p.evaluate(() => !!window.lenis), await p.evaluate(() => document.documentElement.className));
  await p.mouse.move(700, 500); await p.mouse.wheel(0, 800);
  const ys = []; for (let i = 0; i < 6; i++) { await p.waitForTimeout(120); ys.push(await p.evaluate(() => Math.round(scrollY))); }
  console.log('y durante la animación:', ys);
  await p.waitForTimeout(1500);
  await p.mouse.wheel(0, 1500); await p.waitForTimeout(1800); console.log('mini on:', await p.evaluate(() => document.querySelector('[data-mini]').className));
  await p.click('[data-mini]'); await p.waitForTimeout(1700);
  console.log('tras click mini, y =', await p.evaluate(() => Math.round(scrollY)));
  await p.goto('http://localhost:8793/#enciclopedia/priors'); await p.waitForTimeout(500);
  await p.mouse.move(250, 600); await p.mouse.wheel(0, 400); await p.waitForTimeout(800);
  console.log('índice propio:', await p.evaluate(() => document.querySelector('.enc__indice').scrollTop), 'página:', await p.evaluate(() => scrollY));
  console.log('errors', errs);
  await b.close();
})();
