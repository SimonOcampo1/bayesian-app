// Evidencia incierta: certeza del dato en la ficha, efecto en el resultado, revisión, informe, enlace.
const { chromium } = require('playwright-core');
const path = require('path'), fs = require('fs');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.HOME + '/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome' });
  for (const [w, h, n] of [[1440, 900, 'd'], [390, 844, 'm']]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: n === 'm' ? 2 : 1, acceptDownloads: true });
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://localhost:8793/#taller', { waitUntil: 'networkidle' });
    await p.evaluate(() => { localStorage.clear(); localStorage.setItem('statera.vistaEv', 'ficha'); });
    await p.goto('http://localhost:8793/?r=' + n + '#taller?plantilla=urna', { waitUntil: 'networkidle' }); await p.waitForTimeout(400);
    const est = () => p.evaluate(() => ({ post: document.querySelector('.dist-g__t b')?.textContent, fz: document.querySelector('[data-fuerza]').textContent.replace(/\s+/g, ' ').trim(),
      cert: JSON.parse(localStorage.getItem('statera.v1')).casos.find(c => c.plantilla === 'urna').evidencia[0].cert || null, sw: document.documentElement.scrollWidth }));
    console.log(n, 'cierto   ', JSON.stringify(await est()));
    await p.selectOption('[data-ecampo=cert]', 'c70'); await p.waitForTimeout(250);
    console.log(n, 'probable ', JSON.stringify(await est()));
    await p.evaluate(() => window.lenis ? lenis.scrollTo('.ev__pie', { immediate: true, offset: -500 }) : 0); await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(__dirname, 'capturas', 'incierta-' + n + '.png') });
    if (n === 'd') {
      // revisión: marca
      await p.goto('http://localhost:8793/#revelacion'); await p.waitForTimeout(300);
      await p.click('[data-accion=pasoAdelante]'); await p.waitForTimeout(300);
      console.log(n, 'revisión ', await p.evaluate(() => [...document.querySelectorAll('.rv__m')].map(x => x.textContent).join(' | ')));
      await p.goto('http://localhost:8793/#taller'); await p.waitForTimeout(300);
      await p.click('.interruptor'); await p.waitForTimeout(200); await p.click('.dlg button[value=si]'); await p.waitForTimeout(200);
      // informe
      const [d] = await Promise.all([p.waitForEvent('download'), (async () => { await p.click('.barra .menu > summary'); await p.click('[data-accion=markdown]'); })()]);
      console.log(n, 'informe  ', fs.readFileSync(await d.path(), 'utf8').split('\n').filter(l => /Certeza/.test(l)).join(' / '));
      // la enciclopedia
      await p.goto('http://localhost:8793/#enciclopedia/jeffrey'); await p.waitForTimeout(300);
      console.log(n, 'entrada  ', await p.evaluate(() => [document.querySelector('.enc__h').textContent, document.querySelectorAll('.enc__fuentes li').length]));
      await p.goto('http://localhost:8793/#enciclopedia/escalas'); await p.waitForTimeout(300);
      console.log(n, 'escalas  ', await p.evaluate(() => [...document.querySelectorAll('.esc h2')].map(x => x.textContent).join(', ')));
      // deshacer
      await p.goto('http://localhost:8793/#taller'); await p.waitForTimeout(300);
    }
    console.log(n, 'errors', errs);
    await p.close();
  }
  // saneado: clave inventada no entra; válida sí
  const p = await b.newPage();
  const mk = cert => Buffer.from(JSON.stringify({ titulo: 'T', hipotesis: [{ nombre: 'A' }, { nombre: 'B' }], evidencia: [{ titulo: 'x', cert }] })).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  for (const c of ['c85', '<img>']) {
    await p.goto('http://localhost:8793/?s=' + encodeURIComponent(c) + '#taller?caso=' + mk(c), { waitUntil: 'networkidle' }); await p.waitForTimeout(400);
    console.log('importa cert', c, '→', await p.evaluate(() => { const cs = JSON.parse(localStorage.getItem('statera.v1')).casos; return JSON.stringify(cs[cs.length - 1].evidencia[0].cert || null); }));
  }
  await b.close();
})();
