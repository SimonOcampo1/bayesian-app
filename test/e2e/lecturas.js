// Varios evaluadores (VII.6): declarar, cargar su lectura (ficha y matriz), banda, peso igual por escuela, pestaña Lecturas, quitar, enlace.
const { chromium } = require('playwright-core');
const path = require('path');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.HOME + '/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome' });
  for (const [w, h, n] of [[1440, 900, 'd'], [390, 844, 'm']]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: n === 'm' ? 2 : 1 });
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://localhost:8793/#taller', { waitUntil: 'networkidle' }); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('statera.vistaEv', 'ficha'); });
    await p.goto('http://localhost:8793/?r=' + n + '#taller?plantilla=urna', { waitUntil: 'networkidle' }); await p.waitForTimeout(400);
    const res = () => p.evaluate(() => ({ u1: document.querySelector('.dist-g__t b')?.textContent, banda: [...document.querySelectorAll('.ley__banda')].map(x => x.textContent).join(' / ') || null,
      aviso: [...document.querySelectorAll('.avisos p')].map(x => x.textContent).find(t => /evaluadores/.test(t))?.slice(0, 60) || null, sw: document.documentElement.scrollWidth }));
    const lec = () => p.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem('statera.v1')).casos.find(c => c.plantilla === 'urna').lecturas));
    console.log(n, 'inicio    ', JSON.stringify(await res()));
    // declarar un evaluador
    await p.click('[data-accion=tab][data-t=hip]'); await p.waitForTimeout(250);
    await p.click('[data-accion=addLec]'); await p.waitForTimeout(250);
    await p.keyboard.type('Pérez'); await p.fill('.eval__esc', 'Escuela A'); await p.keyboard.press('Tab'); await p.waitForTimeout(300);
    await p.click('[data-accion=pesarComo]'); await p.waitForTimeout(400);
    console.log(n, 'activa    ', await p.evaluate(() => [document.querySelector('.lec-activa')?.textContent.slice(0, 40), document.querySelector('[data-pesa]').value !== '', document.querySelector('.ev .sel').dataset.ref.slice(0, 4)]));
    // Pérez espera la primera extracción mucho más bajo U1
    await (await p.$$('.ev .ev__fila'))[0].$('.ficha[data-nivel=e8]').then(f => f.click()); await p.waitForTimeout(250);
    console.log(n, 'su peso   ', await lec());
    console.log(n, 'propia    ', await p.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem('statera.v1')).casos.find(c => c.plantilla === 'urna').evidencia[0].lik.u1)));
    console.log(n, 'al lado   ', await p.evaluate(() => document.querySelector('.lecs')?.textContent));
    console.log(n, 'banda     ', JSON.stringify(await res()));
    await p.evaluate(() => window.lenis ? lenis.scrollTo('.ev', { immediate: true, offset: -200 }) : 0); await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(__dirname, 'capturas', 'lecturas-' + n + '.png') });
    // matriz con su lectura: la celda es suya
    await p.click('[data-accion=vistaEv][data-v=matriz]'); await p.waitForTimeout(300);
    console.log(n, 'matriz    ', await p.evaluate(() => [document.querySelector('.mz__c select').dataset.celda.slice(0, 4), document.querySelector('.mz__c .mz__l').textContent]));
    await p.selectOption('.mz__f[data-mz] >> nth=0 >> .mz__c select >> nth=1', 'e2'); await p.waitForTimeout(250);
    console.log(n, 'matriz →  ', await lec());
    await p.click('[data-accion=vistaEv][data-v=ficha]'); await p.waitForTimeout(250);
    if (n === 'd') {
      // pestaña Lecturas
      await p.evaluate(() => document.querySelector('[data-accion=resTab][data-t=lec]').click()); await p.waitForTimeout(250);
      console.log(n, 'lecturas  ', await p.evaluate(() => [[...document.querySelectorAll('.dist__et')].map(x => x.textContent).join(' | '), [...document.querySelectorAll('.imp')].map(x => x.textContent).join(' | ')]));
      // un segundo evaluador de la misma escuela con lo mismo; peso igual: una voz
      await p.click('[data-accion=tab][data-t=hip]'); await p.waitForTimeout(250);
      await p.click('[data-accion=addLec]'); await p.waitForTimeout(250);
      await p.keyboard.type('Gómez'); await p.waitForTimeout(100); await p.fill('.eval >> nth=1 >> .eval__esc', 'Escuela A'); await p.keyboard.press('Tab'); await p.waitForTimeout(300);
      await p.evaluate(() => { const c = JSON.parse(localStorage.getItem('statera.v1')); }); 
      await p.click('.eval >> nth=1 >> [data-accion=pesarComo]'); await p.waitForTimeout(300);
      await (await p.$$('.ev .ev__fila'))[0].$('.ficha[data-nivel=e8]').then(f => f.click()); await p.waitForTimeout(150);
      await (await p.$$('.ev .ev__fila'))[1].$('.ficha[data-nivel=e2]').then(f => f.click()); await p.waitForTimeout(150);
      await p.click('[data-accion=tab][data-t=hip]'); await p.waitForTimeout(250);
      await p.click('[data-accion=modoDes][data-v=igual]'); await p.waitForTimeout(250);
      const misma = (await res()).u1;
      await p.fill('.eval >> nth=1 >> .eval__esc', 'Escuela B'); await p.keyboard.press('Tab'); await p.waitForTimeout(400);
      const distinta = (await res()).u1;
      console.log(n, 'peso igual', 'misma escuela', misma, '· distintas', distinta);
      await p.click('[data-accion=modoDes][data-v=propia]'); await p.waitForTimeout(250);
      console.log(n, 'sólo propia', JSON.stringify(await res()));
      // viaja por enlace
      const cs = await p.evaluate(() => JSON.parse(localStorage.getItem('statera.v1')).casos.find(c => c.plantilla === 'urna'));
      const b64 = Buffer.from(JSON.stringify(cs)).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      const p2 = await (await b.newContext()).newPage();
      await p2.goto('http://localhost:8793/?x=1#taller?caso=' + b64, { waitUntil: 'networkidle' }); await p2.waitForTimeout(500);
      console.log(n, 'importado ', await p2.evaluate(() => { const c = JSON.parse(localStorage.getItem('statera.v1')).casos.filter(c => c.titulo.includes('urna')).pop(); return JSON.stringify([c.desacuerdo, c.lecturas.map(l => l.nombre + '/' + l.escuela + '/' + Object.keys(l.lik).length)]); }));
      // quitar con pesos: confirma
      await p.click('.eval >> nth=0 >> [data-accion=quitarLec]'); await p.waitForTimeout(250);
      console.log(n, 'confirma  ', await p.evaluate(() => document.querySelector('.dlg__t')?.textContent));
      await p.click('.dlg button[value=si]'); await p.waitForTimeout(250);
      console.log(n, 'quedan    ', await p.evaluate(() => document.querySelectorAll('.eval').length));
    }
    console.log(n, 'errors', errs);
    await p.close();
  }
  await b.close();
})();
