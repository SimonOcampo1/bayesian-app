// Pauta de PC: ningún bloque con borde o fondo queda achicado. Si no llega al borde derecho de su
// contenedor, tiene que haber otro bloque al lado (fila), o ir centrado con el ancho de sus hermanas.
const { chromium } = require('playwright-core');
const path = require('path');
const W = +(process.argv[2] || 1440);
(async () => {
  const b = await chromium.launch({ executablePath: process.env.HOME + '/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome' });
  const p = await b.newPage({ viewport: { width: W, height: 900 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8793/#taller', { waitUntil: 'networkidle' });
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('statera.recorrido', '1'); localStorage.setItem('statera.vistaEv', 'ficha'); });
  let malos = 0;
  const auditar = async (nombre) => {
    await p.waitForTimeout(350);
    const out = await p.evaluate(() => {
      const raiz = document.querySelector('dialog[open]') || document.body, res = [];
      const nombre = el => el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).join('.') : '');
      for (const el of raiz.querySelectorAll('*')) {
        const cs = getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden' || /fixed|absolute|sticky/.test(cs.position) || /^(BUTTON|SELECT|INPUT|TEXTAREA|SVG|svg|CANVAS|IMG|SUMMARY|LABEL|A)$/.test(el.tagName) || el.closest('svg')) continue;
        const caja = (parseFloat(cs.borderRightWidth) > 0 && cs.borderRightStyle !== 'none' && parseFloat(cs.borderLeftWidth) > 0) || (cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundColor !== 'transparent');
        if (!caja) continue;
        const r = el.getBoundingClientRect(); if (r.width < 160 || r.height < 36) continue;
        const pa = el.parentElement; if (!pa) continue;
        const pr = pa.getBoundingClientRect(), ps = getComputedStyle(pa);
        const der = pr.right - parseFloat(ps.paddingRight) - parseFloat(ps.borderRightWidth), izq = pr.left + parseFloat(ps.paddingLeft) + parseFloat(ps.borderLeftWidth);
        const hueco = der - r.right, huecoIzq = r.left - izq;
        if (hueco < 48 && huecoIzq < 48) continue;
        const centrado = Math.abs(hueco - huecoIzq) < 6;
        if (centrado && r.width > (der - izq) * 0.6) continue; // centrado a propósito y ancho
        // la última de una grilla impar: centrada y del mismo ancho que sus hermanas
        if (centrado && [...pa.children].some(s => s !== el && Math.abs(s.getBoundingClientRect().width - r.width) < 2)) continue;
        const vecino = [...pa.children].some(s => { if (s === el) return false; const q = s.getBoundingClientRect(); return q.width > 0 && q.top < r.bottom - 2 && q.bottom > r.top + 2; });
        if (vecino) continue;
        res.push(nombre(el).slice(0, 70) + ' ← ' + nombre(pa).slice(0, 40) + ' · ancho ' + Math.round(r.width) + ' de ' + Math.round(der - izq) + ' (sobra izq ' + Math.round(huecoIzq) + ', der ' + Math.round(hueco) + ')');
      }
      // y nada se sale de su tarjeta (pastillas, cifras, botones)
      for (const card of raiz.querySelectorAll('.esc__item, .hip, .rv, .cmp, .ev, .mh, .imp, .ajuste, .eval')) {
        const c = card.getBoundingClientRect(); if (!c.width) continue;
        for (const d of card.querySelectorAll('*')) {
          const q = d.getBoundingClientRect(), cs = getComputedStyle(d);
          if (!q.width || cs.position === 'fixed' || d.closest('dialog') !== card.closest('dialog')) continue;
          if (q.left < c.left - 1 || q.right > c.right + 1) { res.push('se sale de ' + nombre(card).slice(0, 30) + ': ' + nombre(d).slice(0, 40) + ' «' + (d.textContent || '').trim().slice(0, 20) + '»'); break; }
        }
      }
      return res;
    });
    const f = nombre.replace(/\W+/g, '-');
    await p.screenshot({ path: path.join('/tmp/claude-1000/-run-media-simon-Disco1Tb-01-Proyectos-repos-bayesian-app/bcf17086-2738-4cdf-aaa8-ccb6c3dbad1b/scratchpad', 'an-' + W + '-' + f + '.png'), fullPage: true });
    malos += out.length;
    console.log((out.length ? '✗ ' : '✓ ') + nombre + (out.length ? '\n    ' + out.join('\n    ') : ''));
  };
  const ir = async h => { await p.goto('http://localhost:8793/?a=' + Math.random() + h, { waitUntil: 'networkidle' }); await p.waitForTimeout(300); };
  const clic = async s => { await p.evaluate(s => document.querySelector(s).click(), s); await p.waitForTimeout(250); };
  for (const pl of ['urna', 'teismo', 'tradiciones']) {
    await ir('#taller?plantilla=' + pl);
    for (const t of ['tray', 'sens', 'imp', 'lec']) if (await p.$('[data-accion=resTab][data-t=' + t + ']')) { await clic('[data-accion=resTab][data-t=' + t + ']'); await auditar(pl + ' res ' + t); }
    await clic('[data-accion=vistaEv][data-v=matriz]'); await auditar(pl + ' matriz');
    await clic('[data-accion=vistaEv][data-v=red]'); await auditar(pl + ' diagrama');
    await clic('[data-accion=vistaEv][data-v=ficha]');
    await clic('[data-accion=tab][data-t=hip]'); await auditar(pl + ' hipótesis');
    await clic('[data-accion=tab][data-t=ev]');
  }
  await ir('#taller?plantilla=urna'); await clic('[data-accion=tab][data-t=hip]'); await clic('[data-accion=addLec]'); await p.keyboard.press('Escape');
  await clic('[data-accion=tab][data-t=hip]'); await auditar('urna con evaluador');
  await clic('[data-accion=resTab][data-t=lec]'); await auditar('urna lecturas');
  await clic('[data-accion=tab][data-t=ev]'); await clic('[data-accion=notaNueva]'); await auditar('nota nueva');
  await ir('#revelacion'); await auditar('rev priors');
  await clic('[data-accion=pasoAdelante]'); await auditar('rev revisión');
  await clic('[data-accion=pasoAdelante]'); await auditar('rev intuición');
  await clic('[data-accion=intuH]'); await clic('[data-accion=revelar]'); await p.waitForTimeout(2600); await auditar('rev revelado');
  await ir('#taller?plantilla=teismo'); await ir('#revelacion'); await clic('[data-accion=pasoAdelante]'); await auditar('rev revisión, 9 datos');
  await ir('#enciclopedia/teorema'); await auditar('enciclopedia');
  await ir('#enciclopedia/escalas'); await auditar('enciclopedia escalas');
  console.log(malos ? malos + ' bloques achicados' : 'sin bloques achicados', 'errors', errs);
  await b.close();
})();
