// Estructura de la evidencia (raíz → subordinados) y su diagrama: nodos, modal, mover/acercar, sellado.
const { chromium } = require('playwright-core');
const path = require('path');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.HOME + '/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome' });
  for (const [w, h, n] of [[1440, 900, 'd'], [390, 844, 'm']]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: n === 'm' ? 2 : 1, hasTouch: n === 'm' });
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://localhost:8793/#taller', { waitUntil: 'networkidle' }); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('statera.vistaEv', 'ficha'); });
    await p.goto('http://localhost:8793/?r=' + n + '#taller?plantilla=tradiciones', { waitUntil: 'networkidle' }); await p.waitForTimeout(400);
    await p.click('[data-accion=vistaEv][data-v=red]'); await p.waitForTimeout(400);
    const red = () => p.evaluate(() => ({ nodos: document.querySelectorAll('.red__n').length, aristas: document.querySelectorAll('.red__arista').length, hips: document.querySelectorAll('.red__h').length,
      factores: document.querySelectorAll('.red__f').length, t: document.querySelector('[data-lienzo]').getAttribute('transform'), sw: document.documentElement.scrollWidth }));
    console.log(n, 'diagrama  ', JSON.stringify(await red()));
    await p.evaluate(() => window.lenis ? lenis.scrollTo('[data-red]', { immediate: true, offset: -90 }) : 0); await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(__dirname, 'capturas', 'red-' + n + '.png') });
    // tocar E1 (la regla de fe)
    await p.click('.red__n[data-id=i1]'); await p.waitForTimeout(500);
    console.log(n, 'modal E1  ', await p.evaluate(() => [document.querySelector('.mh__eti').textContent, document.querySelector('.mh__t').textContent, [...document.querySelectorAll('.mh__estr')].map(x => x.textContent).join(' | ')]));
    await p.screenshot({ path: path.join(__dirname, 'capturas', 'red-modal-' + n + '.png') });
    await p.click('.mh [data-accion=verDato][data-id=i3]'); await p.waitForTimeout(500);
    console.log(n, 'modal E3  ', await p.evaluate(() => [document.querySelectorAll('dialog[open]').length, document.querySelector('.mh__t').textContent, document.querySelector('.mh__estr').textContent, document.querySelector('.mh h3 small')?.textContent]));
    await p.click('.mh [data-accion=selFicha]'); await p.waitForTimeout(700);
    console.log(n, 'ficha E3  ', await p.evaluate(() => [document.querySelectorAll('dialog[open]').length, document.querySelector('.ev__num').textContent, document.querySelector('.ev__cond')?.textContent.slice(0, 60), document.querySelector('[data-ecampo=dep]').disabled]));
    if (n === 'd') {
      // declarar una raíz: II.2 → II.1; II.1 ya no puede elegir a II.2 (ciclo)
      await p.click('[data-accion=filtro][data-f=todos]').catch(() => {});
      await p.evaluate(() => { const b = [...document.querySelectorAll('[data-accion=selDato]')].find(x => x.dataset.id === 'ii2'); b ? b.click() : 0; }); await p.waitForTimeout(300);
      await p.evaluate(() => document.querySelector('.li[data-id=ii2]')?.click()); await p.waitForTimeout(300);
      await p.selectOption('[data-ecampo=raiz]', 'ii1'); await p.waitForTimeout(300);
      await p.evaluate(() => document.querySelector('.ev__cond [data-id=ii1]').click()); await p.waitForTimeout(300);
      console.log(n, 'sin ciclo ', await p.evaluate(() => [document.querySelector('.ev__titulo').value.slice(0, 12), [...document.querySelectorAll('[data-ecampo=raiz] option')].some(o => o.value === 'ii2'), document.querySelector('.ev__cond').textContent.slice(0, 40)]));
      await p.click('[data-accion=vistaEv][data-v=red]'); await p.waitForTimeout(400);
      console.log(n, 'con II.2  ', JSON.stringify(await red()));
      // arrastrar no abre; rueda acerca
      await p.evaluate(() => window.lenis ? lenis.scrollTo('[data-red]', { immediate: true, offset: -90 }) : 0); await p.waitForTimeout(300);
      const box = await p.locator('.red__svg').boundingBox(), n1 = await p.locator('.red__n[data-id=i1]').boundingBox();
      await p.mouse.move(n1.x + 20, n1.y + 20); await p.mouse.down(); await p.mouse.move(n1.x + 140, n1.y + 60, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(300);
      console.log(n, 'arrastre  ', await p.evaluate(() => [document.querySelectorAll('dialog[open]').length, document.querySelector('[data-lienzo]').getAttribute('transform')]));
      await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await p.mouse.wheel(0, -400); await p.waitForTimeout(200);
      console.log(n, 'rueda     ', await p.evaluate(() => document.querySelector('[data-lienzo]').getAttribute('transform')));
      await p.click('[data-accion=redZoom][data-z="0"]'); await p.waitForTimeout(200);
      console.log(n, 'encuadre  ', await p.evaluate(() => document.querySelector('[data-lienzo]').getAttribute('transform')));
      // teclado: Tab hasta un nodo y Enter
      await p.focus('.red__n[data-id=i2]'); await p.keyboard.press('Enter'); await p.waitForTimeout(400);
      console.log(n, 'Enter     ', await p.evaluate(() => document.querySelector('.mh__t')?.textContent));
      await p.keyboard.press('Escape'); await p.waitForTimeout(400);
      // pesar E1 para que haya factores, y ver que el sellado los oculta
      await p.click('[data-accion=vistaEv][data-v=ficha]'); await p.waitForTimeout(300);
      await p.evaluate(() => document.querySelector('.li[data-id=i1]')?.click()); await p.waitForTimeout(300);
      await (await p.$$('.ev .ev__fila'))[0].$('.ficha[data-nivel=e8]').then(f => f.click()); await p.waitForTimeout(200);
      await p.click('[data-accion=vistaEv][data-v=red]'); await p.waitForTimeout(400);
      console.log(n, 'pesado    ', JSON.stringify(await red()), await p.evaluate(() => document.querySelector('.red__n[data-id=i1] rect').getAttribute('class')));
      // sellar: sin factores ni hipótesis tocables
      await p.click('.interruptor >> nth=0'); await p.waitForTimeout(300);
      console.log(n, 'sellado   ', JSON.stringify(await red()), await p.evaluate(() => document.querySelector('.red__h').dataset.accion));
      await p.click('.red__n[data-id=i1]'); await p.waitForTimeout(400);
      console.log(n, 'modal sell', await p.evaluate(() => [!!document.querySelector('.mh .oculto'), !!document.querySelector('.mh__banda')]));
    }
    console.log(n, 'errors', errs);
    await p.close();
  }
  await b.close();
})();
