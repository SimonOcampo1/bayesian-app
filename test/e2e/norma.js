// Priors que no suman 100 %: la app dice la cuenta (declarado → repartido en proporción).
const { chromium } = require('playwright-core');
const path = require('path');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.HOME + '/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome' });
  for (const [w, n] of [[1440, 'd'], [390, 'm']]) {
    const p = await b.newPage({ viewport: { width: w, height: 900 }, deviceScaleFactor: n === 'm' ? 2 : 1 });
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://localhost:8793/#taller', { waitUntil: 'networkidle' }); await p.evaluate(() => localStorage.clear());
    const ver = async plantilla => {
      await p.goto('http://localhost:8793/?n=' + n + plantilla + '#taller?plantilla=' + plantilla, { waitUntil: 'networkidle' }); await p.waitForTimeout(300);
      await p.click('[data-accion=tab][data-t=hip]'); await p.waitForTimeout(250);
      return p.evaluate(() => { const e = document.querySelector('[data-norma]'); return e.hidden ? '(oculta)' : e.textContent; });
    };
    console.log(n, 'tradiciones:', await ver('tradiciones'));
    await p.evaluate(() => window.lenis ? lenis.scrollTo('.seccion', { immediate: true, offset: -120 }) : 0); await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(__dirname, 'capturas', 'norma-' + n + '.png') });
    await p.click('[data-h=cat] .interruptor--pres'); await p.waitForTimeout(250);
    console.log(n, 'con presunción:', await p.evaluate(() => document.querySelector('[data-norma]').textContent));
    console.log(n, 'urna (suma 100 %):', await ver('urna'));
    console.log(n, 'title:', await p.evaluate(() => document.querySelector('[data-priornorm]').title));
    console.log(n, 'errors', errs);
    await p.close();
  }
  await b.close();
})();
