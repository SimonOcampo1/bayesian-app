const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.HOME + '/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome' });
  for (const [w, h, sf, n] of [[390, 844, 2, 'e-m'], [1440, 900, 1, 'e-d']]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: sf });
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://localhost:8793/#taller', { waitUntil: 'networkidle' });
    await p.evaluate(() => localStorage.clear()); await p.reload({ waitUntil: 'networkidle' });
    await p.goto('http://localhost:8793/#revelacion'); await p.waitForTimeout(300);
    await p.click('[data-accion=pasoAdelante]'); await p.waitForTimeout(300);
    await p.click('[data-accion=revPag][data-p="1"]'); await p.waitForTimeout(300);   // segunda página
    await (await p.$$('.rv [data-accion=editarDato]'))[3].click();                      // E14
    await p.waitForTimeout(1800);
    console.log(n, await p.evaluate(() => {
      const t = document.querySelector('.ev').getBoundingClientRect();
      const tope = document.querySelector('.top').offsetHeight + (document.querySelector('.mini.on') ? 52 : 0);
      return { dato: document.querySelector('.ev__num').textContent, topeTarjeta: Math.round(t.top), bajoBarras: t.top >= tope - 2, visible: t.top < innerHeight / 2 };
    }), errs);
    await p.screenshot({ path: require('path').join(__dirname, 'capturas') + '/' + n + '.png' });
    await p.close();
  }
  await b.close();
})();
