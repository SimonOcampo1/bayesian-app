// Notas de cada dato: varias, fechadas, con referencia opcional; editor en el lugar; migración del formato viejo.
const { chromium } = require('playwright-core');
const path = require('path'), fs = require('fs');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.HOME + '/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome' });
  for (const [w, h, n] of [[1440, 900, 'd'], [390, 844, 'm']]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: n === 'm' ? 2 : 1, acceptDownloads: true });
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://localhost:8793/#taller', { waitUntil: 'networkidle' }); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('statera.vistaEv', 'ficha'); });
    await p.goto('http://localhost:8793/?r=' + n + '#taller?plantilla=tradiciones&dato=ii1', { waitUntil: 'networkidle' }); await p.waitForTimeout(400);
    const dato = () => p.evaluate(() => { const e = JSON.parse(localStorage.getItem('statera.v1')).casos.find(c => c.plantilla === 'tradiciones').evidencia.find(e => e.id === 'ii1'); return { desc: e.desc.slice(0, 30), nota: e.nota, notas: e.notas.map(x => x.texto + (x.ref ? ' [' + x.ref.cita + ' ' + x.ref.url + ']' : '')) }; });
    console.log(n, 'inicio   ', JSON.stringify(await dato()), await p.evaluate(() => document.querySelector('.notas__vacio') ? 'vacío explicado' : '?'));
    // primera nota, con Ctrl+Enter
    await p.click('[data-accion=notaNueva]'); await p.waitForTimeout(250);
    await p.keyboard.type('Calcedonia, canon 28: pesa contra el primado de jurisdicción.'); await p.keyboard.press('Control+Enter'); await p.waitForTimeout(250);
    // segunda, con referencia
    await p.click('[data-accion=notaNueva]'); await p.waitForTimeout(250);
    await p.keyboard.type('Hormisdas (519): la fórmula la firman los obispos orientales.');
    await p.click('[data-accion=notaConRef]'); await p.waitForTimeout(200);
    await p.keyboard.type('Denzinger 363'); await p.fill('[data-borrador=url]', 'https://example.org/dh363');
    await p.click('[data-accion=notaGuardar]'); await p.waitForTimeout(250);
    console.log(n, 'dos notas', JSON.stringify(await dato()), await p.evaluate(() => [...document.querySelectorAll('.nota time')].map(t => t.textContent).length));
    // borrador: sobrevive a pesar mientras se escribe
    await p.click('[data-accion=notaNueva]'); await p.waitForTimeout(200); await p.keyboard.type('Borrador a medias');
    await (await p.$$('.ev .ev__fila'))[0].$('.ficha[data-nivel=e6]').then(f => f.click()); await p.waitForTimeout(150);
    await p.click('[data-accion=tab][data-t=hip]'); await p.waitForTimeout(150); await p.click('[data-accion=tab][data-t=ev]'); await p.waitForTimeout(250);
    console.log(n, 'borrador ', await p.evaluate(() => document.querySelector('.nota__campo')?.value));
    await p.click('.nota__campo'); await p.keyboard.press('Escape'); await p.waitForTimeout(200);
    console.log(n, 'Esc      ', await p.evaluate(() => !!document.querySelector('.nota--editor')), (await dato()).notas.length);
    // editar la más reciente
    await p.click('.nota >> nth=0 >> [data-accion=notaEditar]'); await p.waitForTimeout(250);
    await p.keyboard.type(' Ver también Ormisda, ep. 7.'); await p.click('[data-accion=notaGuardar]'); await p.waitForTimeout(250);
    console.log(n, 'editada  ', await p.evaluate(() => [document.querySelector('.nota .nota__texto').textContent.slice(-28), document.querySelector('.nota time').textContent]));
    await p.evaluate(() => window.lenis ? lenis.scrollTo('.notas', { immediate: true, offset: -220 }) : 0); await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(__dirname, 'capturas', 'notas-' + n + '.png') });
    if (n === 'd') {
      // quitar y deshacer
      await p.click('.nota >> nth=1 >> [data-accion=notaQuitar]'); await p.waitForTimeout(200);
      console.log(n, 'quitada  ', (await dato()).notas.length);
      await p.evaluate(() => document.activeElement.blur()); await p.keyboard.press('Control+z'); await p.waitForTimeout(250);
      console.log(n, 'deshecho ', (await dato()).notas.length);
      // filtro «sin nota», revisión, informe, ventana del diagrama
      console.log(n, 'filtro   ', await p.evaluate(() => document.querySelector('[data-accion=filtro][data-f=nota]').textContent));
      const [d] = await Promise.all([p.waitForEvent('download'), (async () => { await p.click('.barra .menu > summary'); await p.click('[data-accion=markdown]'); })()]);
      const md = fs.readFileSync(await d.path(), 'utf8'), i = md.indexOf('### E7');
      console.log(n, 'informe  \n' + md.slice(i, i + 900).split('\n').filter(l => /^- |Notas|^\*/.test(l)).map(l => '            ' + l.slice(0, 120)).join('\n'));
      await p.click('[data-accion=vistaEv][data-v=red]'); await p.waitForTimeout(300);
      await p.click('.red__n[data-id=ii1]'); await p.waitForTimeout(400);
      console.log(n, 'ventana  ', await p.evaluate(() => [document.querySelectorAll('.mh__n').length, [...document.querySelectorAll('.mh .res__t')].map(x => x.textContent).join(' | ')]));
      await p.keyboard.press('Escape'); await p.waitForTimeout(300);
      // migración: un caso guardado con el formato viejo (nota única + fuentes)
      await p.evaluate(() => {
        const s = JSON.parse(localStorage.getItem('statera.v1'));
        const c = s.casos.find(c => c.plantilla === 'urna');
        c.evidencia[0].nota = c.evidencia[0].desc; delete c.evidencia[0].desc; delete c.evidencia[0].notas;          // texto de plantilla
        c.evidencia[1].nota = 'Mi razón propia'; c.evidencia[1].fuentes = [{ cita: 'Climenhaga 2020', lugar: 'p. 3', url: 'https://doi.org/x' }]; delete c.evidencia[1].notas;
        localStorage.setItem('statera.v1', JSON.stringify(s));
      });
      await p.goto('http://localhost:8793/?m=1#taller', { waitUntil: 'networkidle' }); await p.waitForTimeout(300);
      console.log(n, 'migrado  ', await p.evaluate(() => { const c = JSON.parse(localStorage.getItem('statera.v1') || '{}'); const u = (c.casos || []).find(c => c.plantilla === 'urna'); return JSON.stringify(u.evidencia.map(e => ({ desc: (e.desc || '').slice(0, 15), nota: e.nota, fuentes: e.fuentes, notas: (e.notas || []).map(x => x.texto + (x.ref ? ' [' + x.ref.cita + ']' : '')) }))); }));
    }
    console.log(n, 'sw', await p.evaluate(() => document.documentElement.scrollWidth), 'errors', errs);
    await p.close();
  }
  await b.close();
})();
