// Compartir: íconos esenciales a la vista (reiniciar, borrar, compartir) y el resto en el menú;
// diálogo con fichas de qué entra, vista previa, imagen PNG descargada, informe PDF; sellado, sólo el informe.
const { chromium } = require('playwright-core');
const fs = require('fs'), path = require('path');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.HOME + '/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome' });
  for (const [w, n] of [[1440, 'd'], [390, 'm']]) {
    const p = await b.newPage({ viewport: { width: w, height: 900 }, acceptDownloads: true });
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://localhost:8793/#taller', { waitUntil: 'networkidle' });
    await p.evaluate(() => localStorage.clear());
    for (const pl of ['urna', 'diagnostico', 'tradiciones']) {
      await p.goto('http://localhost:8793/?c=' + pl + n + '#taller?plantilla=' + pl, { waitUntil: 'networkidle' });
      await p.evaluate(() => { window.print = () => {}; }); await p.waitForTimeout(300);
      const barra = await p.evaluate(() => ({
        directos: [...document.querySelectorAll('.barra__acc > .ico')].map(x => x.dataset.accion),
        menu: [...document.querySelectorAll('.barra .menu__lista [data-accion]')].map(x => x.dataset.accion),
        una: new Set([...document.querySelectorAll('.barra__acc > *')].map(x => Math.round(x.getBoundingClientRect().top))).size === 1,
        sw: document.documentElement.scrollWidth
      }));
      console.log(n, pl, JSON.stringify(barra));
      await p.click('[data-accion=compartir]'); await p.waitForTimeout(600);
      const dlg = await p.evaluate(() => { const d = document.querySelector('dialog.dlg'), i = d.querySelector('.comp__vista img'); return { fichas: [...d.querySelectorAll('[data-op]')].map(x => x.dataset.op + (x.classList.contains('on') ? '+' : '-')).join(' '), img: i && i.naturalWidth + 'x' + i.naturalHeight, botones: [...d.querySelectorAll('.dlg__acc button')].map(x => x.textContent), dentro: d.getBoundingClientRect().right <= innerWidth }; });
      console.log(n, pl, 'diálogo', JSON.stringify(dlg));
      await p.screenshot({ path: path.join(__dirname, 'capturas', `compartir-${pl}-${n}.png`) });
      await p.click('[data-op=matriz]'); await p.waitForTimeout(500);
      console.log(n, pl, 'sin matriz', await p.evaluate(() => { const i = document.querySelector('.comp__vista img'); return i.naturalWidth + 'x' + i.naturalHeight; }));
      await p.click('[data-op=matriz]'); await p.waitForTimeout(400);
      const [d] = await Promise.all([p.waitForEvent('download'), p.click('.dlg__acc button[value=si]')]);
      const f = path.join(__dirname, 'capturas', `compartir-${pl}-${n}.img.png`); await d.saveAs(f);
      console.log(n, pl, 'png', d.suggestedFilename(), fs.statSync(f).size, 'bytes');
      await p.click('[data-accion=compartir]'); await p.waitForTimeout(300);
      await p.click('.dlg__acc button[value=pdf]'); await p.waitForTimeout(300);
      console.log(n, pl, 'informe armado', await p.evaluate(() => { const i = document.querySelector('.informe'); return i && [!!i.querySelector('.inf__decl'), !!i.querySelector('.inf__barra'), !!i.querySelector('.inf__matriz'), i.querySelector('.inf__gana').textContent]; }));
      if (n === 'd') await p.pdf({ path: path.join(__dirname, 'capturas', `compartir-${pl}.pdf`), format: 'A4' });
      await p.evaluate(() => { const i = document.querySelector('.informe'); if (i) i.remove(); });
    }
    // sellado: sólo el informe, sin derivados
    await p.click('.interruptor'); await p.waitForTimeout(200);
    await p.click('[data-accion=compartir]'); await p.waitForTimeout(300);
    console.log(n, 'sellado', await p.evaluate(() => { const d = document.querySelector('dialog.dlg'); return { img: !!d.querySelector('.comp__vista'), fichas: [...d.querySelectorAll('[data-op]')].map(x => x.dataset.op).join(' '), botones: [...d.querySelectorAll('.dlg__acc button')].map(x => x.textContent) }; }));
    await p.click('.dlg__acc button[value=si]'); await p.waitForTimeout(300);
    console.log(n, 'sellado informe', await p.evaluate(() => { const i = document.querySelector('.informe'); return { decl: !!i.querySelector('.inf__decl'), barra: !!i.querySelector('.inf__barra'), matriz: !!i.querySelector('.inf__matriz'), fuerza: !!i.querySelector('.inf__matriz .f') }; }));
    console.log(n, 'errors', errs);
    await p.close();
  }
  await b.close();
})();
