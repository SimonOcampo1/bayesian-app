// Sensibilidad por dato (un escalón arriba o abajo) y punto de quiebre (qué prior empata a la segunda).
const { chromium } = require('playwright-core');
const path = require('path');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.HOME + '/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome' });
  for (const [w, n] of [[1440, 'd'], [390, 'm']]) {
    const p = await b.newPage({ viewport: { width: w, height: 900 }, deviceScaleFactor: n === 'm' ? 2 : 1 }); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://localhost:8793/#taller', { waitUntil: 'networkidle' }); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('statera.vistaEv', 'ficha'); });
    await p.goto('http://localhost:8793/?s=' + n + '#taller?plantilla=urna', { waitUntil: 'networkidle' }); await p.waitForTimeout(300);
    await p.evaluate(() => document.querySelector('[data-accion=resTab][data-t=sens]').click()); await p.waitForTimeout(300);
    const q = await p.evaluate(() => [...document.querySelectorAll('.hero__panel .res__nota')].map(x => x.textContent).find(t => /tendrían que multiplicarse/.test(t)));
    console.log(n, 'quiebre  ', q);
    console.log(n, 'sensibles', await p.evaluate(() => [...document.querySelectorAll('.imp--sens')].map(x => x.querySelector('b').textContent + ' ' + x.querySelector('small').textContent + ' ' + x.querySelector('.imp__v').textContent).join(' | ')));
    const antes = await p.evaluate(() => localStorage.getItem('statera.v1'));
    console.log(n, 'no toca el caso:', antes === await p.evaluate(() => localStorage.getItem('statera.v1')), '· deshacer vacío:', await p.evaluate(() => document.querySelector('[data-accion=deshacer]').disabled));
    if (n === 'd') {
      // comprobación: con el prior que dice el punto de quiebre, empatan
      await p.click('[data-accion=tab][data-t=hip]'); await p.waitForTimeout(250);
      // la parte del prior que dice el quiebre (80 % para U1, 20 % para U2): tienen que empatar
      await p.fill('.hip >> nth=0 >> [data-num]', '0.8'); await p.fill('.hip >> nth=1 >> [data-num]', '0.2'); await p.waitForTimeout(300);
      console.log(n, 'con 80/20 en el prior:', await p.evaluate(() => [...document.querySelectorAll('.dist-g__t b')].map(x => x.textContent).join(' / ')));
    }
    await p.evaluate(() => window.lenis ? lenis.scrollTo('.hero__panel', { immediate: true, offset: -120 }) : 0); await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(__dirname, 'capturas', 'sens-' + n + '.png') });
    console.log(n, 'sw', await p.evaluate(() => document.documentElement.scrollWidth), 'errors', errs);
    await p.close();
  }
  await b.close();
})();
