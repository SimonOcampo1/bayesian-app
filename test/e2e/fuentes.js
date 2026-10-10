// Fuentes por dato: cargar a mano, enlace sólo http(s), catálogo de disputationes, informe, enlace del caso.
const { chromium } = require('playwright-core');
const path = require('path'), fs = require('fs');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.HOME + '/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome' });
  for (const [w, h, n] of [[1440, 900, 'd'], [390, 844, 'm']]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: n === 'm' ? 2 : 1, acceptDownloads: true });
    const p = await ctx.newPage();
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://localhost:8793/#taller', { waitUntil: 'networkidle' });
    await p.evaluate(() => { localStorage.clear(); localStorage.setItem('statera.vistaEv', 'ficha'); });
    await p.goto('http://localhost:8793/?r=' + n + '#taller?plantilla=tradiciones&dato=ii1', { waitUntil: 'networkidle' }); await p.waitForTimeout(400);
    const guardadas = () => p.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem('statera.v1')).casos.find(c => c.plantilla === 'tradiciones').evidencia.find(e => e.id === 'ii1').fuentes));
    console.log(n, 'obras cargadas al inicio:', await p.evaluate(() => !!window.OBRAS));
    // a mano
    await p.click('[data-accion=addFuente]'); await p.waitForTimeout(300);
    await p.keyboard.type('Ratzinger, J. (1987). Principles of Catholic Theology. Ignatius');
    await p.fill('.ft__lugar', 'pp. 190-203');
    await p.fill('.ft__url', 'javascript:alert(1)');
    console.log(n, 'enlace js visible:', await p.isVisible('.ft__ir'));
    await p.fill('.ft__url', 'https://archive.org/details/principlesofcath0000ratz');
    console.log(n, 'enlace https visible:', await p.isVisible('.ft__ir'));
    // del catálogo
    await p.click('[data-accion=catalogo]'); await p.waitForTimeout(500);
    console.log(n, 'catálogo:', await p.evaluate(() => [document.querySelector('.dlg__t').textContent, document.querySelectorAll('.obras .vers__b').length, document.querySelector('.obras__t')?.textContent]));
    await p.screenshot({ path: path.join(__dirname, 'capturas', 'catalogo-' + n + '.png') });
    await p.click('.obras .vers__b >> nth=3'); await p.waitForTimeout(300);
    await p.click('[data-accion=catalogo]'); await p.waitForTimeout(300);
    console.log(n, '«Ya está»:', await p.evaluate(() => document.querySelectorAll('.obras .vers__b:disabled').length));
    await p.keyboard.press('Escape'); await p.waitForTimeout(200);
    console.log(n, 'guardadas:', await guardadas());
    console.log(n, 'sw:', await p.evaluate(() => document.documentElement.scrollWidth));
    await p.evaluate(() => window.lenis ? lenis.scrollTo('.fts', { immediate: true, offset: -260 }) : 0); await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(__dirname, 'capturas', 'fuentes-' + n + '.png') });
    if (n === 'd') {
      // quitar y deshacer
      await p.click('.ft >> nth=0 >> [data-accion=quitarFuente]'); await p.waitForTimeout(250);
      await p.evaluate(() => document.activeElement.blur()); await p.keyboard.press('Control+z'); await p.waitForTimeout(250);
      console.log(n, 'quitar+deshacer:', await p.evaluate(() => document.querySelectorAll('.ft').length));
      // informe en Markdown
      const [d] = await Promise.all([p.waitForEvent('download'), (async () => { await p.click('.barra .menu > summary'); await p.click('[data-accion=markdown]'); })()]);
      const md = fs.readFileSync(await d.path(), 'utf8'), i = md.indexOf('II.1 · El papado');
      console.log(md.slice(i, i + 900).split('\n').filter(l => /Fuentes|^- /.test(l)).join('\n'));
      // viaja por el enlace del caso, y un enlace malo se sanea
      const caso = await p.evaluate(() => JSON.parse(localStorage.getItem('statera.v1')).casos.find(c => c.plantilla === 'tradiciones'));
      caso.evidencia[0].fuentes = [{ cita: 'X', url: 'javascript:alert(1)' }, 'basura'];
      const b64 = Buffer.from(JSON.stringify(caso)).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      const p2 = await (await b.newContext()).newPage();
      await p2.goto('http://localhost:8793/?r=x#taller?caso=' + b64, { waitUntil: 'networkidle' }); await p2.waitForTimeout(500);
      console.log(n, 'importado:', await p2.evaluate(() => { const c = JSON.parse(localStorage.getItem('statera.v1')).casos.find(c => c.titulo === 'Las tres tradiciones' && c.evidencia.some(e => e.fuentes)); return JSON.stringify([c.evidencia[0].fuentes, c.evidencia.find(e => e.id === 'ii1').fuentes.length]); }));
    }
    console.log(n, 'errors', errs);
    await ctx.close();
  }
  await b.close();
})();
