// Entradas nuevas de la enciclopedia (punto 17): se abren, sin scroll lateral, fórmulas dentro, fuentes completas, enlaces vivos.
const { chromium } = require('playwright-core');
const path = require('path');
const IDS = ['coherencia', 'medidas', 'testimonio', 'calibracion', 'sober', 'resurreccion-numeros'];
(async () => {
  const b = await chromium.launch({ executablePath: process.env.HOME + '/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome' });
  for (const [w, n] of [[1440, 'd'], [340, 'm']]) {
    const p = await b.newPage({ viewport: { width: w, height: 900 }, deviceScaleFactor: n === 'm' ? 2 : 1 }); const errs = []; p.on('pageerror', e => errs.push(e.message));
    for (const id of IDS) {
      await p.goto('http://localhost:8793/?e=' + id + n + '#enciclopedia/' + id, { waitUntil: 'networkidle' }); await p.waitForTimeout(250);
      const r = await p.evaluate(() => {
        const cu = document.querySelector('.enc__cuerpo'), c = cu.getBoundingClientRect();
        const fuera = [...document.querySelectorAll('.formula')].filter(f => f.scrollWidth > f.clientWidth + 1 || f.getBoundingClientRect().right > c.right + 1).length;
        return { titulo: document.querySelector('h1').textContent, sw: document.documentElement.scrollWidth, formulas: document.querySelectorAll('.formula').length, fuera, fuentes: document.querySelectorAll('.enc__fuentes li').length };
      });
      console.log(n, id.padEnd(12), JSON.stringify(r), r.sw <= w && !r.fuera && r.fuentes ? 'OK' : 'MAL');
      if (n === 'm' && id === 'testimonio') await p.screenshot({ path: path.join(__dirname, 'capturas', 'entrada-testimonio-m.png'), fullPage: true });
    }
    // la app enlaza las nuevas
    await p.goto('http://localhost:8793/?e=x' + n + '#taller?plantilla=urna', { waitUntil: 'networkidle' }); await p.waitForTimeout(250);
    await p.evaluate(() => document.querySelector('[data-accion=resTab][data-t=imp]').click()); await p.waitForTimeout(200);
    console.log(n, 'influencia →', await p.evaluate(() => document.querySelector('.hero__panel .quees')?.getAttribute('href')));
    console.log(n, 'errors', errs);
    await p.close();
  }
  await b.close();
})();
