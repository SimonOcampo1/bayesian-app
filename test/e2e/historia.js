// Deshacer / rehacer (botones y Ctrl+Z) y versiones anteriores del caso.
const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.HOME + '/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome' });
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8793/#taller', { waitUntil: 'networkidle' });
  await p.evaluate(() => localStorage.clear()); await p.reload({ waitUntil: 'networkidle' });
  const id = await p.evaluate(() => [...document.querySelectorAll('optgroup[label="Tus casos"] option')].find(o => o.textContent.includes('urna')).value);
  await p.selectOption('select[data-accion=elegir]', id); await p.waitForTimeout(250);
  const st = () => p.evaluate(() => { const s = JSON.parse(localStorage.getItem('statera.v1')); const c = s.casos.find(c => c.plantilla === 'urna'); return { lik: c ? JSON.stringify(c.evidencia[0].lik.u1) : null, nota: c ? c.evidencia[0].desc.slice(-8) : null, n: s.casos.length, actual: document.querySelector('select[data-accion=elegir]').selectedOptions[0].textContent.slice(0, 12), des: document.querySelector('[data-accion=deshacer]').disabled, reh: document.querySelector('[data-accion=rehacer]').disabled }; });
  const ficha = async n => { await (await p.$$('.ev .ev__fila'))[0].$('.ficha[data-nivel=' + n + ']').then(f => f.click()); await p.waitForTimeout(120); };
  console.log('inicio      ', JSON.stringify(await st()));
  await ficha('e8'); await ficha('e2');
  console.log('dos fichas  ', JSON.stringify(await st()));
  await p.keyboard.press('Control+z'); await p.waitForTimeout(150);
  console.log('ctrl+z      ', JSON.stringify(await st()));
  await p.click('[data-accion=deshacer]'); await p.waitForTimeout(150);
  console.log('botón ↶     ', JSON.stringify(await st()));
  await p.keyboard.press('Control+Shift+z'); await p.waitForTimeout(150);
  console.log('ctrl+mayús+z', JSON.stringify(await st()));
  // escribir de corrido: un solo paso; Ctrl+Z dentro del campo es del navegador
  await p.click('.ev__desc'); await p.keyboard.press('Control+End'); await p.keyboard.type(' más', { delay: 40 });
  const conTexto = (await st()).nota;
  await p.evaluate(() => document.activeElement.blur()); await p.keyboard.press('Control+z'); await p.waitForTimeout(150);
  console.log('nota        ', JSON.stringify(conTexto), '→ ctrl+z →', JSON.stringify((await st()).nota));
  // borrar el caso y recuperarlo
  await p.click('.barra .menu > summary'); await p.click('[data-accion=borrar]'); await p.waitForTimeout(200); await p.click('.dlg button[value=si]'); await p.waitForTimeout(250);
  console.log('borrado     ', JSON.stringify(await st()));
  await p.keyboard.press('Control+z'); await p.waitForTimeout(200);
  console.log('recuperado  ', JSON.stringify(await st()));
  // versiones: la primera edición guardó cómo estaba antes
  await p.click('.barra .menu > summary'); await p.click('[data-accion=versiones]'); await p.waitForTimeout(250);
  console.log('versiones   ', await p.evaluate(() => [...document.querySelectorAll('.vers__b')].map(b => b.textContent)));
  await p.screenshot({ path: require('path').join(__dirname, 'capturas', 'versiones.png') });
  await p.click('.vers__b'); await p.waitForTimeout(250);
  console.log('restaurada  ', JSON.stringify(await st()), 'versiones ahora:', await p.evaluate(() => Object.values(JSON.parse(localStorage.getItem('statera.versiones'))).map(l => l.length)));
  await p.keyboard.press('Control+z'); await p.waitForTimeout(150);
  console.log('deshacer res', JSON.stringify(await st()));
  // en celular: barra en una línea
  await p.setViewportSize({ width: 340, height: 800 }); await p.waitForTimeout(300);
  console.log('340 una línea:', await p.evaluate(() => { const a = document.querySelector('.barra__acc').getBoundingClientRect(), t = document.querySelector('.interruptor').getBoundingClientRect(); return Math.abs(a.top - t.top) < 12 && document.documentElement.scrollWidth <= 340; }));
  console.log('errors', errs);
  await b.close();
})();
