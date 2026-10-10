// De la interfaz a la enciclopedia: cada función del método enlaza su entrada, y todo enlace lleva a una entrada que existe.
const { chromium } = require('playwright-core');
const path = require('path');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.HOME + '/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome' });
  for (const [w, n] of [[1440, 'd'], [340, 'm']]) {
    const p = await b.newPage({ viewport: { width: w, height: 900 }, deviceScaleFactor: n === 'm' ? 2 : 1 });
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://localhost:8793/#taller', { waitUntil: 'networkidle' }); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('statera.vistaEv', 'ficha'); });
    await p.goto('http://localhost:8793/?q=' + n + '#taller?plantilla=tradiciones&dato=i2', { waitUntil: 'networkidle' }); await p.waitForTimeout(400);
    const destinos = sel => p.evaluate(sel => [...new Set([...document.querySelectorAll(sel + ' .quees')].map(a => a.getAttribute('href').split('/')[1]))].join(' '), sel);
    console.log(n, 'ficha     ', await destinos('.ev'));
    console.log(n, 'alineados ', await p.evaluate(() => {
      const iz = sel => new Set([...document.querySelectorAll(sel)].map(x => Math.round(x.getBoundingClientRect().left))).size === 1;
      return { '?': iz('.ev__params .quees'), desplegables: iz('.ev__params select'), circulo: getComputedStyle(document.querySelector('.quees')).borderRadius === '50%', texto: [...document.querySelectorAll('.quees')].every(a => a.textContent === '?') };
    }));
    await p.click('[data-accion=tab][data-t=hip]'); await p.waitForTimeout(300);
    await p.click('[data-accion=addLec]'); await p.waitForTimeout(250); await p.keyboard.type('Pérez');
    console.log(n, 'hipótesis ', await destinos('.seccion'), '· sw', await p.evaluate(() => document.documentElement.scrollWidth));
    await p.evaluate(() => window.lenis ? lenis.scrollTo('.hip', { immediate: true, offset: -120 }) : 0); await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(__dirname, 'capturas', 'quees-' + n + '.png') });
    await p.click('[data-accion=pesarComo]'); await p.waitForTimeout(400);
    console.log(n, 'evaluador ', await destinos('.seccion__acc'), '|', await destinos('.lec-activa'));
    // todos los enlaces de la vista llevan a una entrada que existe
    const rotos = await p.evaluate(() => {
      const ids = new Set(); ENCICLOPEDIA.forEach(s => s.entradas.forEach(e => ids.add(e.id)));
      return [...document.querySelectorAll('a[href^="#enciclopedia/"]')].map(a => a.getAttribute('href').split('/')[1]).filter(id => !ids.has(id));
    });
    console.log(n, 'rotos     ', JSON.stringify(rotos));
    await p.click('.lec-activa .quees'); await p.waitForTimeout(500);
    console.log(n, 'lleva a   ', await p.evaluate(() => location.hash + ' · ' + document.querySelector('.enc__h').textContent));
    for (const id of ['presuncion', 'auxiliares', 'desacuerdo', 'primacia', 'jeffrey']) {
      await p.goto('http://localhost:8793/#enciclopedia/' + id); await p.waitForTimeout(250);
      console.log(n, '  ', id.padEnd(11), await p.evaluate(() => document.querySelector('.enc__h').textContent + ' (' + document.querySelectorAll('.enc__fuentes li').length + ' fuentes)'));
    }
    console.log(n, 'errors', errs);
    await p.close();
  }
  await b.close();
})();
