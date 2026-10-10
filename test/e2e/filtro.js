// Filtros de la evidencia (sin nota, no discrimina, dependientes) y reordenar datos.
const { chromium } = require('playwright-core');
const path = require('path');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.HOME + '/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome' });
  for (const [w, h, n] of [[1440, 900, 'd'], [390, 844, 'm']]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: n === 'm' ? 2 : 1 });
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://localhost:8793/#taller', { waitUntil: 'networkidle' });
    await p.evaluate(() => { localStorage.clear(); localStorage.setItem('statera.vistaEv', 'ficha'); });
    await p.goto('http://localhost:8793/?r=' + n + '#taller?plantilla=resurreccion', { waitUntil: 'networkidle' }); await p.waitForTimeout(400);
    const vis = () => p.evaluate(() => ({
      filtros: [...document.querySelectorAll('.filtros button')].map(b => (b.getAttribute('aria-pressed') === 'true' ? '*' : '') + b.textContent.trim() + (b.disabled ? '(off)' : '')).join(' | '),
      lista: [...document.querySelectorAll('.li .li__n, .mz__t b')].map(x => x.textContent).join(' '),
      ficha: document.querySelector('.ev__num')?.textContent || null, pos: document.querySelector('.md__pos')?.textContent || null,
      sw: document.documentElement.scrollWidth }));
    console.log(n, 'inicio   ', JSON.stringify(await vis()));
    await p.click('[data-accion=filtro][data-f=dep]'); await p.waitForTimeout(250);
    console.log(n, 'dep      ', JSON.stringify(await vis()));
    await p.click('.md__paso--sig'); await p.waitForTimeout(250);
    console.log(n, 'siguiente', JSON.stringify(await vis()));
    await p.click('[data-accion=vistaEv][data-v=matriz]'); await p.waitForTimeout(250);
    console.log(n, 'matriz   ', JSON.stringify(await vis()));
    await p.click('[data-accion=vistaEv][data-v=ficha]'); await p.waitForTimeout(250);
    // no discrimina: pesar E1 lo saca de la cuenta
    await p.click('[data-accion=filtro][data-f=plano]'); await p.waitForTimeout(250);
    await (await p.$$('.ev .ev__fila'))[0].$('.ficha[data-nivel=e8]').then(f => f.click()); await p.waitForTimeout(150);
    console.log(n, 'E6 pesado (sigue a la vista)', JSON.stringify(await vis()));
    await p.click('.md__paso--sig'); await p.waitForTimeout(250);
    console.log(n, 'al pasar, sale E6', JSON.stringify(await vis()));
    // sin nota: un dato nuevo
    await p.click('[data-accion=filtro][data-f=todos]'); await p.waitForTimeout(200);
    await p.click('[data-accion=addDato]'); await p.waitForTimeout(300);
    await p.click('[data-accion=filtro][data-f=nota]'); await p.waitForTimeout(250);
    console.log(n, 'sin nota ', JSON.stringify(await vis()));
    // reordenar: E3 sube y baja
    await p.click('[data-accion=filtro][data-f=todos]'); await p.waitForTimeout(200);
    await p.evaluate(() => document.querySelector('[data-accion=pagina][data-p="0"]')?.click()); await p.waitForTimeout(200);
    await p.click('.li[data-id] >> nth=2'); await p.waitForTimeout(250);
    const t3 = await p.inputValue('.ev__titulo');
    await p.click('[data-accion=mover][data-d="-1"]'); await p.waitForTimeout(250);
    console.log(n, 'subió    ', await p.evaluate(() => document.querySelector('.ev__num').textContent), (await p.inputValue('.ev__titulo')) === t3, await p.evaluate(() => JSON.parse(localStorage.getItem('statera.v1')).casos.find(c => c.plantilla === 'resurreccion').evidencia.slice(0, 3).map(e => e.titulo.slice(0, 14))));
    if (n === 'd') {
      await p.evaluate(() => document.activeElement.blur());
      await p.keyboard.press('Alt+ArrowUp'); await p.waitForTimeout(250);
      console.log(n, 'alt+↑    ', await p.evaluate(() => [document.querySelector('.ev__num').textContent, document.querySelector('[data-accion=mover][data-d="-1"]').disabled]));
      await p.keyboard.press('Control+z'); await p.keyboard.press('Control+z'); await p.waitForTimeout(250);
      console.log(n, 'deshecho ', await p.evaluate(() => JSON.parse(localStorage.getItem('statera.v1')).casos.find(c => c.plantilla === 'resurreccion').evidencia.slice(0, 3).map(e => e.titulo.slice(0, 14))));
    }
    await p.click('[data-accion=filtro][data-f=dep]'); await p.waitForTimeout(250);
    await p.evaluate(() => window.lenis ? lenis.scrollTo('.subtabs--main', { immediate: true, offset: -90 }) : 0); await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(__dirname, 'capturas', 'filtro-' + n + '.png') });
    console.log(n, 'errors', errs);
    await p.close();
  }
  await b.close();
})();
