const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.HOME + '/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome' });
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  let nativos = 0; p.on('dialog', d => { nativos++; d.dismiss(); });
  await p.goto('http://localhost:8793/#taller', { waitUntil: 'networkidle' });
  await p.evaluate(() => localStorage.clear()); await p.reload({ waitUntil: 'networkidle' });
  const n = () => p.evaluate(() => document.querySelectorAll('select[data-accion=elegir] option').length);
  const n0 = await n();
  // borrar → cancelar
  await p.click('.barra .menu > summary'); await p.click('[data-accion=borrar]'); await p.waitForTimeout(300);
  await p.screenshot({ path: require('path').join(__dirname, 'capturas', 'dlg.png') });
  await p.click('.dlg button[value=no]'); await p.waitForTimeout(200);
  const n1 = await n();
  // borrar → Escape
  await p.click('.barra .menu > summary'); await p.click('[data-accion=borrar]'); await p.waitForTimeout(200); await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  const n2 = await n();
  // borrar → aceptar
  await p.click('.barra .menu > summary'); await p.click('[data-accion=borrar]'); await p.waitForTimeout(200); await p.click('.dlg button[value=si]'); await p.waitForTimeout(300);
  const n3 = await n();
  // sellar: activar, luego desactivar → cancelar con clic fuera, luego aceptar
  await p.click('.interruptor'); await p.waitForTimeout(200);
  const sell1 = await p.evaluate(() => !!document.querySelector('.velo'));
  await p.click('.interruptor'); await p.waitForTimeout(250);
  await p.mouse.click(10, 10); await p.waitForTimeout(250);
  const sell2 = await p.evaluate(() => ({ velo: !!document.querySelector('.velo'), check: document.querySelector('[data-accion=sellar]').checked, dlg: !!document.querySelector('.dlg') }));
  await p.click('.interruptor'); await p.waitForTimeout(250); await p.click('.dlg button[value=si]'); await p.waitForTimeout(300);
  const sell3 = await p.evaluate(() => ({ velo: !!document.querySelector('.velo'), check: document.querySelector('[data-accion=sellar]').checked }));
  console.log({ n0, cancelar: n1, escape: n2, aceptar: n3, sellado: sell1, clicFuera: sell2, quitarSello: sell3, nativos, lenisActivo: await p.evaluate(() => !lenis.isStopped) });
  await p.screenshot({ path: require('path').join(__dirname, 'capturas', 'bar.png') });
  console.log('errors', errs);
  await b.close();
})();
