const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.HOME + '/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome' });
  const D = require('path').join(__dirname, 'capturas') + '/';
  for (const [w, h, sf, n] of [[390, 844, 2, 'l-m'], [1440, 900, 1, 'l-d']]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: sf });
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://localhost:8793/#taller', { waitUntil: 'networkidle' });
    await p.evaluate(() => localStorage.clear()); await p.reload({ waitUntil: 'networkidle' });
    const id = await p.evaluate(() => [...document.querySelectorAll('select[data-accion=elegir] option')].find(o => o.textContent.includes('resurrección')).value);
    await p.selectOption('select[data-accion=elegir]', id); await p.waitForTimeout(300);
    const nLi = (await p.$$('.li')).length;
    for (let k = 0; k < nLi; k++) {
      await (await p.$$('.li'))[k].click(); await p.waitForTimeout(80);
      const filas = await p.$$('.ev .ev__fila');
      for (let i = 0; i < filas.length; i++) await (await filas[i].$(`.ficha[data-nivel=${i === 0 ? 'e8' : 'e2'}]`)).click();
    }
    await p.evaluate(() => lenis.scrollTo(0, { immediate: true })); await p.waitForTimeout(400);
    await p.evaluate(() => { const y = document.querySelector('.dist-g').getBoundingClientRect().top + scrollY - 160; lenis.scrollTo(y, { immediate: true }); }); await p.waitForTimeout(500);
    await p.screenshot({ path: D + n + '-ley.png' });
    // mini: bajar, cambiar de dato, ver que no se re-anime
    await p.evaluate(() => { const y = document.querySelector('.md').getBoundingClientRect().top + scrollY - 100; lenis.scrollTo(y, { immediate: true }); }); await p.waitForTimeout(900);
    const antes = await p.evaluate(() => document.querySelector('[data-mini]').className);
    const marca = await p.evaluate(() => { const m = document.querySelector('[data-mini]'); m.dataset.marca = 'x'; return 1; });
    await (await p.$$('.li'))[2].click(); await p.waitForTimeout(80);
    const durante = await p.evaluate(() => { const m = document.querySelector('[data-mini]'); return { on: m.classList.contains('on'), mismo: m.dataset.marca === 'x' }; });
    await p.waitForTimeout(700);
    await p.screenshot({ path: D + n + '-mini.png' });
    console.log(n, { antes, durante, errs });
    await p.close();
  }
  await b.close();
})();
