const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.HOME + '/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome' });
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8793/#taller', { waitUntil: 'networkidle' });
  await p.evaluate(() => localStorage.clear()); await p.reload({ waitUntil: 'networkidle' });
  const info = () => p.evaluate(() => ({ items: document.querySelectorAll('.li').length, pag: document.querySelector('.pager__p.on')?.textContent, sel: document.querySelector('.li.on .li__n')?.textContent, pos: document.querySelector('.md__pos')?.textContent }));
  console.log('inicio', await info());
  await p.click('.pager__p:nth-of-type(3)'); console.log('pag3', await info());
  await p.evaluate(() => document.activeElement.blur()); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight'); console.log('→→', await info());
  for (let i = 0; i < 11; i++) { await p.keyboard.press('ArrowRight'); await p.evaluate(() => document.activeElement.blur()); }
  console.log('+11 (cruza página)', await info());
  await p.evaluate(() => window.scrollTo(0, 1100)); await p.waitForTimeout(400);
  await p.screenshot({ path: require('path').join(__dirname, 'capturas', 'pag.png') });
  await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(300);
  await p.evaluate(() => document.querySelector('.md').scrollIntoView()); await p.waitForTimeout(300);
  await p.screenshot({ path: require('path').join(__dirname, 'capturas', 'pag-m.png') });
  console.log('sw', await p.evaluate(() => document.documentElement.scrollWidth), 'errors', errs);
  await b.close();
})();
