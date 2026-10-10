// Pauta de diseño: anchos aprovechados y simetría. En el celular, lo que va a lo ancho llega a los dos
// bordes con el mismo margen; los controles gemelos miden lo mismo y se alinean en columna.
const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.HOME + '/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome' });
  let fallas = 0;
  for (const w of [340, 390, 430, 1440]) {
    const p = await b.newPage({ viewport: { width: w, height: 900 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://localhost:8793/#taller', { waitUntil: 'networkidle' }); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('statera.vistaEv', 'ficha'); });
    await p.goto('http://localhost:8793/?s=' + w + '#taller?plantilla=tradiciones', { waitUntil: 'networkidle' }); await p.waitForTimeout(300);
    const r = await p.evaluate(movil => {
      const sec = document.querySelector('.seccion').getBoundingClientRect(), m = el => { const x = el.getBoundingClientRect(); return [Math.round(x.left - sec.left), Math.round(sec.right - x.right)]; };
      const out = {};
      if (movil) {
        out.pestañas = m(document.querySelector('.subtabs--main'));
        out.ultimaPestaña = m(document.querySelector('.subtabs--main button:last-child'))[1];
        out.filaVistas = m(document.querySelector('.seccion__acc'));
        out.botonALaDerecha = m(document.querySelector('.seccion__acc .btn--mas'))[1];
        out.mostrar = m(document.querySelector('.filtros'));
      }
      const seg = document.querySelector('.seg').getBoundingClientRect(), btn = document.querySelector('.seccion__acc .btn--mas').getBoundingClientRect();
      out.mismaFila = Math.abs(seg.top - btn.top) < 4;
      out.cortados = [...document.querySelectorAll('.seg button, .subtabs--main button')].filter(x => x.scrollWidth > x.clientWidth + 1).length;
      out.sw = document.documentElement.scrollWidth - innerWidth;
      return out;
    }, w < 640);
    await p.click('[data-accion=tab][data-t=hip]'); await p.waitForTimeout(250);
    r.preguntasEnColumna = await p.evaluate(() => [...document.querySelectorAll('.hip')].every(h => new Set([...h.querySelectorAll('.ajuste__cab .quees')].map(q => Math.round(q.getBoundingClientRect().left))).size === 1));
    await p.click('[data-accion=tab][data-t=ev]'); await p.waitForTimeout(200); await p.click('[data-accion=vistaEv][data-v=matriz]'); await p.waitForTimeout(300);
    r.notaYFuerza = await p.evaluate(() => { const f = document.querySelector('.mz__f[data-mz]'), a = f.querySelector('.notas-b').getBoundingClientRect(), c = f.querySelector('.mz__fz .fz').getBoundingClientRect(); return Math.round(a.width) === Math.round(c.width) && Math.round(a.height) === Math.round(c.height) && Math.abs(a.top - c.top) < 2; });
    // y nunca pegados a la barra de celdas: al menos 8 px de aire, en todas las filas
    r.aireConCeldas = await p.evaluate(() => Math.min(...[...document.querySelectorAll('.mz__f[data-mz]')].map(f => {
      const n = f.querySelector('.notas-b').getBoundingClientRect(), cs = [...f.querySelectorAll('.mz__c')].map(x => x.getBoundingClientRect());
      return Math.min(...cs.map(c => { const dx = Math.max(c.left - n.right, n.left - c.right, 0), dy = Math.max(c.top - n.bottom, n.top - c.bottom, 0); return Math.max(dx, dy); }));
    })));
    const ok = (w >= 640 || (r.pestañas.join() === '0,0' && r.ultimaPestaña === 0 && r.filaVistas.join() === '0,0' && r.botonALaDerecha === 0 && r.mostrar.join() === '0,0')) && r.mismaFila && !r.cortados && !r.sw && r.preguntasEnColumna && r.notaYFuerza && r.aireConCeldas >= 8;
    if (!ok) fallas++;
    console.log(w, ok ? 'OK' : 'FALLA', JSON.stringify(r), errs.length ? errs : '');
    await p.close();
  }
  console.log(fallas ? fallas + ' anchos con fallas' : 'simétrico en todos los anchos');
  await b.close();
})();
