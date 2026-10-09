const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.HOME + '/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome' });
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  const st = () => p.evaluate(() => ({ tab: document.querySelector('.enc__pag-t')?.firstChild?.textContent, items: document.querySelectorAll('.enc__indice li').length }));
  await p.goto('http://localhost:8793/#enciclopedia/religion-mal', { waitUntil: 'networkidle' }); await p.waitForTimeout(300);
  console.log('entrada de Contextos:', await st());
  await p.click('.enc__pag .ico:last-child'); console.log('flecha →:', await st());
  await p.click('.enc__lista a'); await p.waitForTimeout(300); console.log('navegó:', await st(), await p.evaluate(() => location.hash));
  await p.fill('.enc__buscar', 'Climenhaga'); await p.waitForTimeout(200); console.log('búsqueda:', await st());
  await p.fill('.enc__buscar', ''); await p.waitForTimeout(200);
  await p.goto('http://localhost:8793/#enciclopedia/teorema'); await p.waitForTimeout(400);
  await p.screenshot({ path: require('path').join(__dirname, 'capturas', 'idx.png') });
  console.log('errors', errs);
  await b.close();
})();
