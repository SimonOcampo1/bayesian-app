// La enciclopedia en el celular: ninguna entrada se desplaza de costado; las fórmulas, con la estética de las citas.
const { chromium } = require('playwright-core');
const path = require('path');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.HOME + '/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome' });
  for (const w of [340, 390, 1440]) {
    const p = await b.newPage({ viewport: { width: w, height: 844 }, deviceScaleFactor: 2 });
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://localhost:8793/#enciclopedia', { waitUntil: 'networkidle' });
    const ids = await p.evaluate(() => { const o = []; ENCICLOPEDIA.forEach(s => s.entradas.forEach(e => o.push(e.id))); return o; });
    const malas = [];
    for (const id of ids) {
      await p.goto('http://localhost:8793/#enciclopedia/' + id); await p.waitForTimeout(80);
      const r = await p.evaluate(() => {
        const sw = document.documentElement.scrollWidth, vw = document.documentElement.clientWidth;
        const anchas = [...document.querySelectorAll('.enc__cuerpo *')].filter(el => el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflowX !== 'visible').map(el => el.className || el.tagName);
        const fs = [...document.querySelectorAll('.formula')].map(f => { const r = f.getBoundingClientRect(); return { fuera: r.right > vw + 1 || r.left < -1, estilo: getComputedStyle(f).fontStyle }; });
        return { sw, vw, anchas, fs };
      });
      if (r.sw > r.vw || r.anchas.length || r.fs.some(f => f.fuera || f.estilo !== 'italic')) malas.push(id + ' ' + JSON.stringify(r));
    }
    console.log(w, ids.length + ' entradas;', malas.length ? 'con problemas:\n  ' + malas.join('\n  ') : 'ninguna se desborda; todas las fórmulas en itálica y dentro', errs.length ? errs : '');
    if (w === 390) for (const id of ['teorema', 'odds', 'auxiliares']) {
      await p.goto('http://localhost:8793/#enciclopedia/' + id); await p.waitForTimeout(200);
      await p.evaluate(() => { const f = document.querySelector('.formula'); if (f) f.scrollIntoView({ block: 'center' }); });
      await p.waitForTimeout(300);
      await p.screenshot({ path: path.join(__dirname, 'capturas', 'formula-' + id + '.png') });
    }
    await p.close();
  }
  await b.close();
})();
