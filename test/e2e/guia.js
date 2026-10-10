// Recorrido de bienvenida (primera vez, pasos, Escape, no por enlace) y fichas de nivel con el teclado.
const { chromium } = require('playwright-core');
const path = require('path');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.HOME + '/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome' });
  for (const [w, h, n] of [[1440, 900, 'd'], [390, 844, 'm']]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: n === 'm' ? 2 : 1 });
    await ctx.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false })); // como un visitante real
    const p = await ctx.newPage();
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://localhost:8793/#taller', { waitUntil: 'networkidle' }); await p.waitForTimeout(1200);
    console.log(n, 'primera vez, sale solo:', !!(await p.$('.guia')));
    for (let i = 0; i < 6; i++) {
      await p.waitForTimeout(1500);
      const r = await p.evaluate(() => {
        const g = document.querySelector('.guia').getBoundingClientRect(), f = document.querySelector('.guia-foco');
        const ft = f && f.getBoundingClientRect();
        return { paso: document.querySelector('.guia__eti small').textContent, t: document.querySelector('.guia__t').textContent, foco: f ? f.className.split(' ')[0] || f.tagName : null,
          visible: !!ft && ft.top >= 0 && ft.top < g.top, sw: document.documentElement.scrollWidth };
      });
      console.log(n, JSON.stringify(r));
      if (i === 3) await p.screenshot({ path: path.join(__dirname, 'capturas', 'guia-' + n + '.png') });
      await p.click('.guia .btn--rubrica');
    }
    await p.waitForTimeout(300);
    console.log(n, 'terminado:', !(await p.$('.guia')), await p.evaluate(() => localStorage.getItem('statera.recorrido')), 'resaltado restante:', await p.evaluate(() => document.querySelectorAll('.guia-foco').length));
    await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(1200);
    console.log(n, 'segunda visita, no sale:', !(await p.$('.guia')));
    // desde el pie, y Escape lo cierra
    await p.click('.pie__guia'); await p.waitForTimeout(600);
    await p.keyboard.press('Escape'); await p.waitForTimeout(200);
    console.log(n, 'pie + Escape:', !(await p.$('.guia')));
    // por enlace profundo, en una visita nueva: no sale
    const ctx2 = await b.newContext({ viewport: { width: w, height: h } });
    await ctx2.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }));
    const p2 = await ctx2.newPage();
    await p2.goto('http://localhost:8793/#taller?plantilla=tradiciones&dato=ii1', { waitUntil: 'networkidle' }); await p2.waitForTimeout(1200);
    console.log(n, 'por enlace, no sale:', !(await p2.$('.guia')));
    await ctx2.close();
    console.log(n, 'errors', errs);
    await ctx.close();
  }
  // fichas con el teclado
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto('http://localhost:8793/?k=1#taller?plantilla=urna', { waitUntil: 'networkidle' }); await p.waitForTimeout(300);
  const tabulables = await p.evaluate(() => [...document.querySelectorAll('.ev .sel')].map(s => [...s.querySelectorAll('.ficha')].filter(f => f.tabIndex === 0).length));
  console.log('fichas tabulables por fila (número directo → la neutral):', JSON.stringify(tabulables));
  const lik = () => p.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem('statera.v1')).casos.find(c => c.plantilla === 'urna').evidencia[0].lik.u1));
  await p.focus('.ev .sel >> nth=0 >> .ficha[tabindex="0"]');
  await p.keyboard.press('ArrowRight'); await p.waitForTimeout(100);
  console.log('→', await lik(), await p.evaluate(() => document.activeElement.dataset.nivel));
  await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowUp'); await p.waitForTimeout(100);
  console.log('→↑', await lik());
  await p.keyboard.press('Home'); await p.waitForTimeout(100);
  console.log('Inicio', await p.evaluate(() => document.activeElement.dataset.nivel), 'dato sigue:', await p.evaluate(() => document.querySelector('.ev__num').textContent));
  await p.keyboard.press('End'); await p.waitForTimeout(100);
  console.log('Fin', await p.evaluate(() => document.activeElement.dataset.nivel), await p.evaluate(() => document.activeElement.getAttribute('aria-checked')));
  // la intuición rehace la vista: el foco sigue en la ficha
  await p.goto('http://localhost:8793/?k=2#revelacion', { waitUntil: 'networkidle' }); await p.waitForTimeout(300);
  await p.click('[data-accion=pasoAdelante]'); await p.click('[data-accion=pasoAdelante]'); await p.waitForTimeout(300);
  await p.click('.intu__h >> nth=0'); await p.waitForTimeout(200);
  await p.focus('.sel[data-ref=intu] .ficha[tabindex="0"]'); await p.keyboard.press('ArrowLeft'); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(150);
  console.log('intuición ←←', await p.evaluate(() => [document.activeElement.dataset.nivel, document.activeElement.closest('.sel')?.dataset.ref]));
  await b.close();
})();
