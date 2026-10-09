const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.HOME + '/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome' });
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8793/#taller', { waitUntil: 'networkidle' });
  await p.evaluate(() => localStorage.clear()); await p.reload({ waitUntil: 'networkidle' });
  const elegir = async t => { const id = await p.evaluate(t => [...document.querySelectorAll('select[data-accion=elegir] option')].find(o => o.textContent.includes(t)).value, t); await p.selectOption('select[data-accion=elegir]', id); await p.waitForTimeout(300); };
  const estado = t => p.evaluate(t => { const c = JSON.parse(localStorage.getItem('statera.v1')).casos.find(c => c.titulo.includes(t)); return { priors: c.hipotesis.map(h => h.prior), lik0: c.evidencia[0].lik, nota0: c.evidencia[0].nota.slice(0, 20), plantilla: c.plantilla }; }, t);
  // urna: tocar valores
  await elegir('urna');
  await (await p.$$('.ev .ev__fila'))[0].$('.ficha[data-nivel=e8]').then(f => f.click()); await p.waitForTimeout(150);
  console.log('urna tocada:', JSON.stringify((await estado('urna')).lik0));
  await p.click('.barra .menu > summary'); await p.click('[data-accion=reiniciar]'); await p.waitForTimeout(300);
  console.log('texto modal:', await p.evaluate(() => document.querySelector('.dlg__d').textContent.slice(0, 70)));
  await p.screenshot({ path: require('path').join(__dirname, 'capturas', 'reini.png') });
  await p.click('.dlg button[value=no]'); await p.waitForTimeout(200);
  console.log('tras cancelar:', JSON.stringify((await estado('urna')).lik0));
  await p.click('.barra .menu > summary'); await p.click('[data-accion=reiniciar]'); await p.waitForTimeout(250); await p.click('.dlg button[value=si]'); await p.waitForTimeout(300);
  console.log('urna reiniciada:', JSON.stringify(await estado('urna')));
  // teísmo: abierto
  await elegir('Existe Dios');
  await (await p.$$('.ev .ev__fila'))[0].$('.ficha[data-nivel=e7]').then(f => f.click()); await p.waitForTimeout(150);
  await p.click('.barra .menu > summary'); await p.click('[data-accion=reiniciar]'); await p.waitForTimeout(250);
  console.log('texto modal abierto:', await p.evaluate(() => document.querySelector('.dlg__d').textContent.slice(0, 120)));
  await p.click('.dlg button[value=si]'); await p.waitForTimeout(300);
  console.log('teísmo reiniciado:', JSON.stringify(await estado('Existe Dios')));
  console.log('errors', errs);
  await b.close();
})();
