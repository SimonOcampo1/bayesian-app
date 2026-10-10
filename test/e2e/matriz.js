// Vista matriz: datos × hipótesis, carga por celda, fuerza oculta si sellado, sin desborde en celular.
const { chromium } = require('playwright-core');
const path = require('path');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.HOME + '/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome' });
  for (const [w, h, n] of [[1440, 900, 'd'], [390, 844, 'm']]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: n === 'm' ? 2 : 1 });
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://localhost:8793/#taller', { waitUntil: 'networkidle' });
    await p.evaluate(() => localStorage.clear());
    await p.goto('http://localhost:8793/?r=' + n + '#taller?plantilla=resurreccion', { waitUntil: 'networkidle' }); await p.waitForTimeout(400);
    await p.click('[data-accion=vistaEv][data-v=matriz]'); await p.waitForTimeout(300);
    const info = () => p.evaluate(() => ({
      filas: document.querySelectorAll('.mz__f[data-mz]').length, celdas: document.querySelectorAll('.mz__c').length,
      fz: [...document.querySelectorAll('[data-mzfz]')].map(x => x.textContent).join(' '), sw: document.documentElement.scrollWidth,
      pager: document.querySelector('.pager__r')?.textContent || null }));
    console.log(n, 'matriz     ', JSON.stringify(await info()));
    // cargar: E1 bajo la primera hipótesis → Casi seguro; bajo la última → Casi imposible
    await p.selectOption('.mz__f[data-mz] >> nth=0 >> .mz__c select >> nth=0', 'e8');
    await p.selectOption('.mz__f[data-mz] >> nth=0 >> .mz__c select >> nth=-1', 'e0'); await p.waitForTimeout(200);
    console.log(n, 'cargado    ', JSON.stringify(await info()), await p.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem('statera.v1')).casos.find(c => c.plantilla === 'resurreccion').evidencia[0].lik)));
    // teclado: celda enfocada + inicial
    if (n === 'd') {
      await p.focus('.mz__f[data-mz] >> nth=1 >> .mz__c select >> nth=0'); await p.keyboard.type('Esp'); await p.waitForTimeout(200);
      console.log(n, 'tecla «Esp»', await p.evaluate(() => document.querySelectorAll('.mz__f[data-mz]')[1].querySelector('.mz__c select').value));
      await p.keyboard.press('Escape');
    }
    if (n === 'd') await p.evaluate(() => window.lenis ? lenis.scrollTo('.seccion', { immediate: true, offset: -80 }) : 0); else await p.evaluate(() => window.scrollTo(0, 0));
    await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(__dirname, 'capturas', 'matriz-' + n + '.png'), fullPage: n === 'm' });
    // deshacer la última celda
    await p.evaluate(() => document.activeElement.blur()); await p.keyboard.press('Control+z'); await p.waitForTimeout(200);
    console.log(n, 'ctrl+z     ', await p.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem('statera.v1')).casos.find(c => c.plantilla === 'resurreccion').evidencia.slice(0, 2).map(e => e.lik))));
    // sellado: sin fuerza
    await p.click('.interruptor'); await p.waitForTimeout(200);
    console.log(n, 'sellado fz ', JSON.stringify((await info()).fz));
    // título → ficha de ese dato; la vista se recuerda
    await p.click('.mz__f[data-mz] >> nth=2 >> .mz__t'); await p.waitForTimeout(400);
    console.log(n, 'a la ficha ', await p.evaluate(() => document.querySelector('.ev__num')?.textContent), await p.evaluate(() => localStorage.getItem('statera.vistaEv')));
    console.log(n, 'errors', errs);
    await p.close();
  }
  // tres tradiciones (35 datos): paginada
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto('http://localhost:8793/?r=t#taller?plantilla=tradiciones', { waitUntil: 'networkidle' });
  await p.click('[data-accion=vistaEv][data-v=matriz]'); await p.waitForTimeout(300);
  console.log('tradiciones', await p.evaluate(() => ({ filas: document.querySelectorAll('.mz__f[data-mz]').length, pager: document.querySelector('.pager__r')?.textContent })));
  await p.mouse.wheel(0, 1400); await p.waitForTimeout(1600);
  await p.screenshot({ path: path.join(__dirname, 'capturas', 'matriz-scroll.png') });
  console.log('cabecera fija bajo mini:', await p.evaluate(() => { const c = document.querySelector('.mz__cab').getBoundingClientRect(), m = document.querySelector('.mini').getBoundingClientRect(); return { cab: Math.round(c.top), mini: Math.round(m.bottom), ok: c.top >= m.bottom - 2 }; }));
  await b.close();
})();
