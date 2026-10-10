// Rango propio por dato: «Rango» y dos fichas; centro en el cálculo, banda de punta a punta; matriz; quitar.
const { chromium } = require('playwright-core');
const path = require('path');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.HOME + '/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome' });
  for (const [w, n] of [[1440, 'd'], [390, 'm']]) {
    const p = await b.newPage({ viewport: { width: w, height: 900 }, deviceScaleFactor: n === 'm' ? 2 : 1 }); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://localhost:8793/#taller', { waitUntil: 'networkidle' }); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('statera.vistaEv', 'ficha'); });
    await p.goto('http://localhost:8793/?r=' + n + '#taller?plantilla=urna', { waitUntil: 'networkidle' }); await p.waitForTimeout(300);
    const sel = '.ev .ev__fila >> nth=0 >> .sel';
    const lik = () => p.evaluate(() => { const s = JSON.parse(localStorage.getItem('statera.v1')); const c = s.casos.find(c => c.id === s.actual); const e = c.evidencia[0]; return JSON.stringify(e.lik[c.hipotesis[0].id]); });
    await p.click(sel + ' >> .ficha[data-nivel=e3]');
    await p.click(sel + ' >> [data-accion=rango]'); await p.waitForTimeout(100);
    console.log(n, 'modo      ', await p.locator(sel + ' >> [data-leyenda]').textContent(), '| botón:', await p.locator(sel + ' >> .sel__rango').textContent());
    await p.click(sel + ' >> .ficha[data-nivel=e6]'); await p.waitForTimeout(200);
    console.log(n, 'guardado  ', await lik());
    console.log(n, 'fichas    ', await p.evaluate(() => [...document.querySelectorAll('.ev .ev__fila .sel')[0].querySelectorAll('.ficha')].map(f => f.dataset.nivel + (f.classList.contains('on') ? '●' : f.classList.contains('en-rango') ? '◐' : '')).join(' ')));
    console.log(n, 'leyenda   ', await p.locator(sel + ' >> [data-leyenda]').textContent());
    console.log(n, 'aviso     ', await p.evaluate(() => [...document.querySelectorAll('.avisos p')].map(x => x.textContent).find(t => /rango propio/.test(t))));
    await p.evaluate(() => window.lenis ? lenis.scrollTo('.ev', { immediate: true, offset: -100 }) : 0); await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(__dirname, 'capturas', 'rango-' + n + '.png') });
    console.log(n, 'sw', await p.evaluate(() => document.documentElement.scrollWidth), w);
    if (n === 'd') {
      // la matriz lo muestra y un nivel lo reemplaza
      await p.click('[data-accion=vistaEv][data-v=matriz]'); await p.waitForTimeout(300);
      console.log(n, 'matriz    ', await p.evaluate(() => [...document.querySelector('.mz__c').querySelectorAll('span')].map(x => x.textContent).join(' · ')), '| select:', await p.evaluate(() => document.querySelector('.mz__c select').selectedOptions[0].textContent));
      await p.click('[data-accion=vistaEv][data-v=ficha]'); await p.waitForTimeout(300);
      await p.click(sel + ' >> [data-accion=rango]'); await p.waitForTimeout(200);
      console.log(n, 'quitado   ', await lik(), '| botón:', await p.locator(sel + ' >> .sel__rango').textContent());
      // modo y otra vez el mismo nivel: cancela sin rango
      await p.click(sel + ' >> [data-accion=rango]'); await p.click(sel + ' >> .ficha[data-nivel=e3]'); await p.waitForTimeout(150);
      console.log(n, 'mismo     ', await lik(), '| modo:', await p.evaluate(() => document.querySelector('.ev .ev__fila .sel').classList.contains('sel--rango')));
      await p.keyboard.press('Control+z'); await p.waitForTimeout(150);
      console.log(n, 'deshacer  ', await lik());
    }
    console.log(n, 'errors', errs);
    await p.close();
  }
  await b.close();
})();
