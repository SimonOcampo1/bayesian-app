const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.HOME + '/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome' });
  for (const [w, h, n] of [[390, 844, 'm'], [1440, 900, 'd']]) {
    for (const caso of ['urna', 'taxi', 'Diagnóstico', 'resurrección']) {
      const p = await b.newPage({ viewport: { width: w, height: h } });
      const errs = []; p.on('pageerror', e => errs.push(e.message));
      await p.goto('http://localhost:8793/#taller', { waitUntil: 'networkidle' });
      await p.evaluate(() => localStorage.clear()); await p.reload({ waitUntil: 'networkidle' });
      const id = await p.evaluate(t => [...document.querySelectorAll('select[data-accion=elegir] option')].find(o => o.textContent.includes(t) && !o.value.startsWith('plantilla')).value, caso);
      await p.selectOption('select[data-accion=elegir]', id); await p.waitForTimeout(250);
      await p.goto('http://localhost:8793/#revelacion'); await p.waitForTimeout(300);
      await p.click('[data-accion=pasoAdelante]'); await p.waitForTimeout(300);
      const bs = await p.$$('.rv [data-accion=editarDato]');
      await bs[bs.length - 1].click(); await p.waitForTimeout(1800);
      const r = await p.evaluate(() => { const t = document.querySelector('.ev').getBoundingClientRect(); const tope = document.querySelector('.top').offsetHeight; return { y: Math.round(t.top), ok: t.top >= tope - 2 && t.top < innerHeight * 0.45 }; });
      console.log(n, caso.padEnd(13), JSON.stringify(r), errs.length ? errs : '');
      await p.close();
    }
  }
  // plantilla desde la lista + barra en una línea
  for (const w of [340, 360, 390, 430]) {
    const p = await b.newPage({ viewport: { width: w, height: 800 } });
    await p.goto('http://localhost:8793/#taller', { waitUntil: 'networkidle' }); await p.waitForTimeout(250);
    const antes = await p.evaluate(() => document.querySelectorAll('optgroup[label="Tus casos"] option').length);
    await p.click('[data-accion=nuevo]'); await p.waitForTimeout(300); await p.click('.dlg button[value="plantilla:2"]'); await p.waitForTimeout(400);
    const r = await p.evaluate(() => { const a = document.querySelector('.barra__acc').getBoundingClientRect(), t = document.querySelector('.interruptor').getBoundingClientRect(); return { casos: document.querySelectorAll('optgroup[label="Tus casos"] option').length, actual: document.querySelector('select[data-accion=elegir]').selectedOptions[0].textContent, mismaLinea: Math.abs(a.top - t.top) < 12, sw: document.documentElement.scrollWidth }; });
    console.log(w, 'antes', antes, JSON.stringify(r));
    if (w === 390) await p.screenshot({ path: require('path').join(__dirname, 'capturas', 'barra390.png'), clip: { x: 0, y: 80, width: 390, height: 160 } });
    await p.close();
  }
  await b.close();
})();
