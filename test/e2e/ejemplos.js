// Ejemplos para tocar en la enciclopedia (punto 18): urna (teorema), taxi (tasa base), urnas de Laplace (testimonio),
// y las tres cuentas de la resurrección (Swinburne, McGrew, Christopoulos).
// Valores de partida contra la cuenta exacta, cambios en vivo, nada se guarda, sin desbordes.
const { chromium } = require('playwright-core');
const path = require('path');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.HOME + '/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome' });
  for (const [w, n] of [[1440, 'd'], [340, 'm']]) {
    const p = await b.newPage({ viewport: { width: w, height: 900 }, deviceScaleFactor: n === 'm' ? 2 : 1 }); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://localhost:8793/#enciclopedia/teorema', { waitUntil: 'networkidle' }); await p.evaluate(() => localStorage.clear());
    const antes = await p.evaluate(() => localStorage.getItem('statera.v1'));
    const ley = () => p.evaluate(() => [...document.querySelectorAll('.ej .ej__ley:not(.ej__ley--grid) span')].map(s => s.textContent.trim()).join(' | '));
    const mover = (id, v) => p.evaluate(([id, v]) => { const i = document.querySelector('[data-ej="' + id + '"]'); i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); }, [id, v]);
    const caja = () => p.evaluate(() => { const e = document.querySelector('.ej').getBoundingClientRect(), c = document.querySelector('.enc__cuerpo').getBoundingClientRect(); return { sw: document.documentElement.scrollWidth, dentro: e.left >= c.left - 1 && e.right <= c.right + 1, fuera: [...document.querySelectorAll('.ej *')].filter(x => { const r = x.getBoundingClientRect(); return r.width && (r.right > e.right + 1 || r.left < e.left - 1); }).length }; });

    console.log(n, 'urna   2 negras ', await ley(), '(esperado U1 20 %)');
    await mover('blancas', 2); console.log(n, 'urna   +2 blanc ', await ley(), '(esperado 50 %)');
    await mover('prior', 80); console.log(n, 'urna   prior 80 ', await ley(), '(esperado 80 %)');
    console.log(n, 'urna   caja     ', JSON.stringify(await caja()));
    if (n === 'm') { await p.evaluate(() => document.querySelector('.ej').scrollIntoView({ block: 'start' })); await p.waitForTimeout(200); await p.screenshot({ path: path.join(__dirname, 'capturas', 'ej-urna-m.png') }); }

    await p.goto('http://localhost:8793/#enciclopedia/tasa-base', { waitUntil: 'networkidle' }); await p.waitForTimeout(200);
    console.log(n, 'taxi   15/80    ', await ley(), '(esperado azul 41 %)', '| llenas:', await p.evaluate(() => document.querySelectorAll('.ej__grid i.si').length), '(12 + 17 = 29)');
    await mover('azules', 50); console.log(n, 'taxi   50/80    ', await ley(), '(esperado 80 %)');
    console.log(n, 'taxi   caja     ', JSON.stringify(await caja()));
    if (n === 'm') { await mover('azules', 15); await p.evaluate(() => document.querySelector('.ej').scrollIntoView({ block: 'start' })); await p.waitForTimeout(200); await p.screenshot({ path: path.join(__dirname, 'capturas', 'ej-taxi-m.png') }); }

    await p.goto('http://localhost:8793/#enciclopedia/testimonio', { waitUntil: 'networkidle' }); await p.waitForTimeout(200);
    console.log(n, 'laplace numerada', await ley(), '(esperado 90 %)');
    await p.click('[data-accion=ejModo][data-v=color]'); await p.waitForTimeout(100);
    console.log(n, 'laplace blanca  ', await ley(), '(esperado ≈ 0,9 %)');
    console.log(n, 'laplace caja    ', JSON.stringify(await caja()));
    if (n === 'd') await p.screenshot({ path: path.join(__dirname, 'capturas', 'ej-laplace-d.png') });
    await p.goto('http://localhost:8793/#enciclopedia/resurreccion-numeros', { waitUntil: 'networkidle' }); await p.waitForTimeout(200);
    const res = () => p.evaluate(() => [...document.querySelectorAll('.ej')].map(e => (e.querySelector('.ej__ley b') || [...e.querySelectorAll('.ej__pasos b')].pop()).textContent.trim()));
    console.log(n, 'resurr. inicio  ', await res(), '(esperado 97,1 % | > 99,9 % | 88 %)');
    await mover('fn', 8); await mover('d', 30);
    await p.click('[data-g=prior] [data-v=teis]'); await p.click('[data-g=dep] [data-v=parc]'); await p.waitForTimeout(100);
    console.log(n, 'resurr. movido  ', await res(), '(esperado 50 % | 1 en 100.001 | > 99,9 %)');
    const cajas = await p.evaluate(() => { const c = document.querySelector('.enc__cuerpo').getBoundingClientRect(); return { sw: document.documentElement.scrollWidth, fuera: [...document.querySelectorAll('.ej, .ej *')].filter(x => { const r = x.getBoundingClientRect(); return r.width && (r.right > c.right + 1 || r.left < c.left - 1); }).length }; });
    console.log(n, 'resurr. cajas   ', JSON.stringify(cajas));
    if (n === 'm') await p.screenshot({ path: path.join(__dirname, 'capturas', 'ej-resurreccion-m.png'), fullPage: true });
    console.log(n, 'no guarda:', antes === await p.evaluate(() => localStorage.getItem('statera.v1')), 'errors', errs);
    await p.close();
  }
  await b.close();
})();
