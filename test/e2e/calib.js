// Calibración personal: cada primera revelación deja un punto (intuición contra cálculo); resellar no lo duplica.
const { chromium } = require('playwright-core');
const path = require('path');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.HOME + '/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome' });
  for (const [w, n] of [[1440, 'd'], [390, 'm']]) {
    const p = await b.newPage({ viewport: { width: w, height: 900 }, deviceScaleFactor: n === 'm' ? 2 : 1 }); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://localhost:8793/#taller', { waitUntil: 'networkidle' }); await p.evaluate(() => localStorage.clear());
    const revelar = async (plantilla, h) => {
      await p.goto('http://localhost:8793/?c=' + n + plantilla + '#taller?plantilla=' + plantilla, { waitUntil: 'networkidle' }); await p.waitForTimeout(300);
      await p.goto('http://localhost:8793/?c=' + n + plantilla + '#revelacion', { waitUntil: 'networkidle' }); await p.waitForTimeout(300);
      while (await p.$('[data-accion=pasoAdelante]')) { await p.click('[data-accion=pasoAdelante]'); await p.waitForTimeout(150); }
      await p.click('[data-accion=intuH] >> nth=' + h); await p.click('.sel[data-ref=intu] .ficha[data-nivel=c8]'); await p.waitForTimeout(150);
      await p.click('[data-accion=revelar]'); await p.waitForTimeout(2600);
    };
    console.log(n, 'sin revelar:', await p.evaluate(() => localStorage.getItem('statera.calibracion')));
    await revelar('urna', 0);
    await revelar('taxi', 0);
    const reg = () => p.evaluate(() => JSON.parse(localStorage.getItem('statera.calibracion')).map(x => x.hip.slice(0, 14) + ' ' + Math.round(x.esp * 100) + '→' + Math.round(x.real * 100) + (x.acerto ? ' ✓' : '')));
    console.log(n, 'registro   ', JSON.stringify(await reg()));
    console.log(n, 'texto      ', await p.evaluate(() => document.querySelector('.cal').innerText.replace(/\n+/g, ' | ')));
    console.log(n, 'puntos     ', await p.evaluate(() => document.querySelectorAll('.cal circle').length), 'actual marcado:', await p.evaluate(() => document.querySelectorAll('.cal circle.cal__mio').length));
    // resellar y revelar otra vez: no se suma
    p.once('dialog', d => d.accept());
    await p.click('[data-accion=resellar]'); await p.waitForTimeout(200);
    if (await p.$('.dlg button[value=si]')) await p.click('.dlg button[value=si]'); await p.waitForTimeout(300);
    while (await p.$('[data-accion=pasoAdelante]')) { await p.click('[data-accion=pasoAdelante]'); await p.waitForTimeout(150); }
    await p.click('[data-accion=intuH] >> nth=1'); await p.click('[data-accion=revelar]'); await p.waitForTimeout(2600);
    console.log(n, 'tras resell', JSON.stringify(await reg()));
    await p.evaluate(() => window.lenis ? lenis.scrollTo('.cal', { immediate: true, offset: -120 }) : document.querySelector('.cal').scrollIntoView()); await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(__dirname, 'capturas', 'calib-' + n + '.png') });
    console.log(n, 'sw', await p.evaluate(() => document.documentElement.scrollWidth), w, 'errors', errs);
    await p.close();
  }
  await b.close();
})();
