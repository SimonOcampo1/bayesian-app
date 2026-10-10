// Auxiliares (VII.4): declarar en la hipótesis, absorber un dato, efecto exacto, ad hoc, sensibilidad, matriz, informe, quitar, enlace.
const { chromium } = require('playwright-core');
const path = require('path'), fs = require('fs');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.HOME + '/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome' });
  for (const [w, h, n] of [[1440, 900, 'd'], [390, 844, 'm']]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: n === 'm' ? 2 : 1, acceptDownloads: true });
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://localhost:8793/#taller', { waitUntil: 'networkidle' }); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('statera.vistaEv', 'ficha'); });
    await p.goto('http://localhost:8793/?r=' + n + '#taller?plantilla=tradiciones&dato=i4', { waitUntil: 'networkidle' }); await p.waitForTimeout(400);
    const caso = () => p.evaluate(() => JSON.parse(localStorage.getItem('statera.v1')).casos.find(c => c.plantilla === 'tradiciones'));
    // en la ficha de I.4: la católica lo absorbe con el desarrollo
    console.log(n, 'línea «absorbe»:', await p.evaluate(() => [document.querySelectorAll('[data-absorbe]').length, document.querySelectorAll('[data-absorbe] option').length - 1]));
    await p.selectOption('[data-absorbe]', 'cat:aux-cat'); await p.waitForTimeout(300);
    console.log(n, 'filas', await p.evaluate(() => [...document.querySelectorAll('.ev__fila .ev__h')].map(x => x.textContent.replace(/\s+/g, ' ').trim()).join(' | ')));
    // sin desarrollo: sorprendente; con desarrollo: muy esperable
    await (await p.$$('.ev .ev__fila'))[0].$('.ficha[data-nivel=e2]').then(f => f.click()); await p.waitForTimeout(150);
    await p.click('.ev__fila--aux .ficha[data-nivel=e7]'); await p.waitForTimeout(250);
    const r = await p.evaluate(() => {
      const E = ESCALAS, pa = E.nivel('credencia', 'c5').p, sin = E.nivel('expectativa', 'e2').p, con = E.nivel('expectativa', 'e7').p, ind = E.nivel('expectativa', 'e4').p;
      const L = pa * con + (1 - pa) * sin, esperado = L / (L + 2 * ind);
      return { esperado: Math.round(esperado * 1000) / 10, mostrado: document.querySelector('.dist-g__t b')?.textContent, lider: document.querySelector('.mini__t')?.textContent };
    });
    console.log(n, 'cálculo  ', JSON.stringify(r));
    if (n === 'd') {
      // la hipótesis: efecto, marcarla ad hoc, aviso
      await p.click('[data-accion=tab][data-t=hip]'); await p.waitForTimeout(300);
      console.log(n, 'uso      ', await p.evaluate(() => document.querySelector('[data-h=cat] .aux__uso').textContent));
      await p.click('[data-h=cat] [data-accion=auxAntes][data-v=no]'); await p.waitForTimeout(250);
      console.log(n, 'aviso    ', await p.evaluate(() => [...document.querySelectorAll('.avisos p')].map(x => x.textContent).find(t => /ad hoc/.test(t))?.slice(0, 120)));
      await p.selectOption('[data-h=cat] [data-acampo=prior]', 'c2'); await p.waitForTimeout(250);
      console.log(n, 'prior bajo', await p.evaluate(() => [document.querySelector('.dist-g__t b')?.textContent, document.querySelector('[data-h=cat] [data-auxefecto]').textContent]));
      await p.evaluate(() => window.lenis ? lenis.scrollTo('[data-h=cat] .ajustes', { immediate: true, offset: -200 }) : 0); await p.waitForTimeout(300);
      await p.screenshot({ path: path.join(__dirname, 'capturas', 'auxiliar-hip.png') });
      // sensibilidad
      await p.evaluate(() => document.querySelector('[data-accion=resTab][data-t=sens]').click()); await p.waitForTimeout(250);
      console.log(n, 'sens     ', await p.evaluate(() => [...document.querySelectorAll('.dist__et')].map(x => x.textContent).join(' | ')));
      // matriz: marca A
      await p.click('[data-accion=tab][data-t=ev]'); await p.waitForTimeout(200);
      await p.click('[data-accion=vistaEv][data-v=matriz]'); await p.waitForTimeout(300);
      console.log(n, 'matriz A ', await p.evaluate(() => document.querySelectorAll('.mz__a').length));
      await p.click('[data-accion=vistaEv][data-v=ficha]'); await p.waitForTimeout(300);
      // informe
      const [d] = await Promise.all([p.waitForEvent('download'), (async () => { await p.click('.barra .menu > summary'); await p.click('[data-accion=markdown]'); })()]);
      const md = fs.readFileSync(await d.path(), 'utf8');
      console.log(n, 'informe  ', md.split('\n').filter(l => /desarrollo/i.test(l)).map(l => l.slice(0, 110)).join('\n             '));
      // viaja por enlace
      const cs = await caso(); const b64 = Buffer.from(JSON.stringify(cs)).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      const p2 = await (await b.newContext()).newPage();
      await p2.goto('http://localhost:8793/?x=1#taller?caso=' + b64, { waitUntil: 'networkidle' }); await p2.waitForTimeout(500);
      console.log(n, 'importado', await p2.evaluate(() => { const c = JSON.parse(localStorage.getItem('statera.v1')).casos.filter(c => c.titulo === 'Las tres tradiciones').pop(); const e = c.evidencia.find(e => e.id === 'i4'); return JSON.stringify([c.hipotesis[0].aux[0].antes, c.hipotesis[0].aux[0].prior, e.aux]); }), await p2.evaluate(() => document.querySelector('.dist-g__t b')?.textContent));
      // «no la usa» y deshacer
      await p.click('[data-accion=quitarAbs]'); await p.waitForTimeout(250);
      console.log(n, 'sin uso  ', await p.evaluate(() => [document.querySelector('.dist-g__t b')?.textContent, document.querySelectorAll('.ev__fila--aux').length]));
      await p.evaluate(() => document.activeElement.blur()); await p.keyboard.press('Control+z'); await p.waitForTimeout(250);
      console.log(n, 'deshecho ', await p.evaluate(() => [document.querySelector('.dist-g__t b')?.textContent, document.querySelectorAll('.ev__fila--aux').length]));
      // quitar la auxiliar entera: el dato deja de usarla
      await p.click('[data-accion=tab][data-t=hip]'); await p.waitForTimeout(250);
      await p.click('[data-h=cat] [data-accion=quitarAux]'); await p.waitForTimeout(250);
      console.log(n, 'sin aux  ', JSON.stringify((await caso()).evidencia.find(e => e.id === 'i4').aux));
    } else {
      await p.evaluate(() => window.lenis ? lenis.scrollTo('.ev__filas', { immediate: true, offset: -160 }) : 0); await p.waitForTimeout(300);
      await p.screenshot({ path: path.join(__dirname, 'capturas', 'auxiliar-m.png') });
      console.log(n, 'sw', await p.evaluate(() => document.documentElement.scrollWidth));
    }
    console.log(n, 'errors', errs);
    await p.close();
  }
  await b.close();
})();
