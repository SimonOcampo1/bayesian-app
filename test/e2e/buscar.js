// Búsqueda en la enciclopedia: resultados a la vista (también en el celular, donde el índice es un desplegable),
// sin acentos, cuenta en el resumen, elegir uno lleva a la entrada; borrar vuelve al índice.
const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.HOME + '/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome' });
  for (const [w, n] of [[1440, 'd'], [390, 'm']]) {
    const p = await b.newPage({ viewport: { width: w, height: 844 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://localhost:8793/?b=' + n + '#enciclopedia/teorema', { waitUntil: 'networkidle' });
    const estado = () => p.evaluate(() => {
      const ix = document.querySelector('[data-indice]'), a = [...ix.querySelectorAll('li a')];
      return { resumen: document.querySelector('[data-idx-t]').textContent, abierto: ix.closest('details').open, visibles: a.filter(x => x.getBoundingClientRect().height > 0).length, primero: a[0] && a[0].textContent };
    });
    await p.click('.enc__buscar'); await p.keyboard.type('holandes', { delay: 25 }); await p.waitForTimeout(200);
    const r1 = await estado(); console.log(n, 'holandes   ', JSON.stringify(r1), r1.abierto && r1.visibles && /coherencia/i.test(r1.primero) ? 'OK' : 'MAL');
    await p.fill('.enc__buscar', 'zzzz'); await p.waitForTimeout(150);
    console.log(n, 'nada       ', JSON.stringify(await estado()));
    await p.fill('.enc__buscar', 'calibr'); await p.waitForTimeout(150);
    const r2 = await estado(); console.log(n, 'calibr     ', JSON.stringify(r2), /calibración/.test(r2.primero) ? 'OK (título primero)' : 'MAL');
    await p.click('[data-indice] li a >> nth=0'); await p.waitForTimeout(300);
    console.log(n, 'elegido    ', await p.evaluate(() => document.querySelector('.enc__h').textContent), '| índice abierto:', await p.evaluate(() => document.querySelector('.enc__menu').open));
    await p.fill('.enc__buscar', ''); await p.waitForTimeout(150);
    console.log(n, 'borrado    ', JSON.stringify(await estado()));
    console.log(n, 'errors', errs);
    await p.close();
  }
  await b.close();
})();
