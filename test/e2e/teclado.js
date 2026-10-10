// Ventanas con el teclado del celular: siempre dentro del área visible, se abran donde se abran.
// El teclado se simula con un visualViewport falso (el navegador sin ventana no tiene teclado).
const { chromium } = require('playwright-core');
const path = require('path');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.HOME + '/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome' });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true });
  await ctx.addInitScript(() => {
    const vv = new EventTarget(); vv.width = 390; vv.height = innerHeight; vv.offsetTop = 0; vv.offsetLeft = 0; vv.scale = 1;
    Object.defineProperty(window, 'visualViewport', { get: () => vv });
    window.teclado = (alto, arriba) => { vv.height = alto; vv.offsetTop = arriba; vv.dispatchEvent(new Event('resize')); };
  });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8793/#taller', { waitUntil: 'networkidle' }); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('statera.vistaEv', 'ficha'); });
  await p.goto('http://localhost:8793/?t=1#taller?plantilla=tradiciones&dato=ii1', { waitUntil: 'networkidle' }); await p.waitForTimeout(400);
  const caja = () => p.evaluate(() => { const d = document.querySelector('dialog.mh[open]'), r = d.getBoundingClientRect(), vv = visualViewport;
    return { top: Math.round(r.top), bottom: Math.round(r.bottom), visible: [vv.offsetTop, vv.offsetTop + vv.height], dentro: r.top >= vv.offsetTop - 1 && r.bottom <= vv.offsetTop + vv.height + 1,
      botones: (() => { const g = d.querySelector('[data-accion=notaGuardar]'); if (!g) return null; const q = g.getBoundingClientRect(); return q.top >= vv.offsetTop && q.bottom <= vv.offsetTop + vv.height; })() }; });
  for (const [et, scroll] of [['arriba de la página', 0], ['a mitad', 900], ['abajo', 99999]]) {
    await p.evaluate(y => { (window.lenis ? lenis.scrollTo(Math.min(y, document.body.scrollHeight), { immediate: true }) : scrollTo(0, y)); }, scroll); await p.waitForTimeout(200);
    await p.evaluate(() => document.querySelector('[data-accion=notaNueva]').click()); await p.waitForTimeout(500);
    const casos = [['Android (teclado abajo)', 470, 0], ['iPhone, la página corrida', 420, 310], ['área muy baja', 300, 120]];
    for (const [nombre, alto, arriba] of casos) {
      await p.evaluate(([a, o]) => teclado(a, o), [alto, arriba]); await p.waitForTimeout(150);
      const c = await caja();
      console.log(et.padEnd(20), nombre.padEnd(26), JSON.stringify(c), c.dentro && c.botones ? 'OK' : 'FALLA');
      if (et === 'a mitad' && nombre.startsWith('iPhone')) await p.screenshot({ path: path.join(__dirname, 'capturas', 'teclado-iphone.png') });
    }
    await p.evaluate(() => teclado(innerHeight, 0)); await p.waitForTimeout(150);
    const sin = await caja();
    console.log(et.padEnd(20), 'sin teclado'.padEnd(26), JSON.stringify({ top: sin.top, bottom: sin.bottom }), 'centrada:', Math.abs((sin.top + sin.bottom) / 2 - 422) < 30);
    await p.keyboard.press('Escape'); await p.waitForTimeout(400);
  }
  // también la ventana de lectura
  await p.evaluate(() => document.querySelector('[data-accion=notaNueva]').click()); await p.waitForTimeout(400);
  await p.keyboard.type('una nota'); await p.keyboard.press('Control+Enter'); await p.waitForTimeout(400);
  await p.evaluate(() => document.querySelector('.nota-p').click()); await p.waitForTimeout(400);
  await p.evaluate(() => teclado(420, 200)); await p.waitForTimeout(150);
  console.log('lectura'.padEnd(20), 'iPhone'.padEnd(26), (await caja()).dentro ? 'OK' : 'FALLA');
  console.log('errors', errs);
  await b.close();
})();
