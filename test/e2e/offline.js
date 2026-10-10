// Instalable y sin red: manifest válido para Chrome, y la app abre offline con sus fuentes.
const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.HOME + '/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome' });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8793/#taller', { waitUntil: 'networkidle' });
  await p.evaluate(() => navigator.serviceWorker.ready);
  await p.reload({ waitUntil: 'networkidle' }); // ya controlada: fuentes y demás pasan por la caché
  const cdp = await ctx.newCDPSession(p);
  const inst = await cdp.send('Page.getInstallabilityErrors');
  console.log('instalable:', inst.installabilityErrors.length ? JSON.stringify(inst.installabilityErrors) : 'sí');
  const m = await cdp.send('Page.getAppManifest');
  console.log('manifest:', m.errors.length ? JSON.stringify(m.errors) : 'sin errores');
  await ctx.setOffline(true);
  for (const h of ['#taller', '#enciclopedia/teorema', '#taller?plantilla=urna']) {
    await p.goto('http://localhost:8793/?r=' + Math.random() + h, { waitUntil: 'load' }); await p.waitForTimeout(600);
    console.log('offline', h.padEnd(24), await p.evaluate(async () => ({
      app: !!document.querySelector('.barra, .enc'), caso: document.querySelector('select[data-accion=elegir]')?.selectedOptions[0].textContent.slice(0, 20),
      garamond: document.fonts.check('16px "EB Garamond"'), geist: await document.fonts.load('300 16px Geist').then(f => f.length > 0), lenis: !!window.lenis })));
  }
  await p.screenshot({ path: require('path').join(__dirname, 'capturas', 'offline.png') });
  console.log('errors', errs);
  await b.close();
})();
