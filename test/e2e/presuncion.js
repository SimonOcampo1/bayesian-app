// Presunciones declaradas (VII.2): activar, fuerza, efecto, sensibilidad, aviso, informe, sellado, quitar y deshacer.
const { chromium } = require('playwright-core');
const path = require('path'), fs = require('fs');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.HOME + '/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome' });
  for (const [w, h, n] of [[1440, 900, 'd'], [390, 844, 'm']]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: n === 'm' ? 2 : 1, acceptDownloads: true });
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://localhost:8793/#taller', { waitUntil: 'networkidle' }); await p.evaluate(() => localStorage.clear());
    await p.goto('http://localhost:8793/?r=' + n + '#taller?plantilla=tradiciones', { waitUntil: 'networkidle' }); await p.waitForTimeout(400);
    await p.click('[data-accion=tab][data-t=hip]'); await p.waitForTimeout(250);
    const est = () => p.evaluate(() => ({
      cat: document.querySelector('.dist-g__t b')?.textContent, efecto: document.querySelector('[data-h=cat] [data-presefecto]')?.textContent,
      aviso: [...document.querySelectorAll('.avisos p')].map(x => x.textContent).find(t => t.startsWith('Presunción')) || null, sw: document.documentElement.scrollWidth }));
    console.log(n, 'declaradas:', await p.evaluate(() => [...document.querySelectorAll('.ajuste__nota')].map(x => x.value.slice(0, 28)).join(' | ')));
    console.log(n, 'apagadas  ', JSON.stringify(await est()));
    await p.click('[data-h=cat] .interruptor--pres'); await p.waitForTimeout(250);
    console.log(n, 'católica  ', JSON.stringify(await est()));
    await p.click('[data-h=cat] [data-accion=presN][data-n=p10]'); await p.waitForTimeout(250);
    console.log(n, 'fuerte    ', JSON.stringify(await est()));
    await p.evaluate(() => window.lenis ? lenis.scrollTo('.hips', { immediate: true, offset: -120 }) : 0); await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(__dirname, 'capturas', 'presuncion-' + n + '.png') });
    // sensibilidad
    await p.evaluate(() => document.querySelector('[data-accion=resTab][data-t=sens]').click()); await p.waitForTimeout(250);
    console.log(n, 'sensibilidad:', await p.evaluate(() => [...document.querySelectorAll('.dist__et')].map(x => x.textContent).join(' | ')));
    if (n === 'd') {
      const [d] = await Promise.all([p.waitForEvent('download'), (async () => { await p.click('.barra .menu > summary'); await p.click('[data-accion=markdown]'); })()]);
      console.log(n, 'informe:', fs.readFileSync(await d.path(), 'utf8').split('\n').filter(l => /Presunción/.test(l)).map(l => l.slice(0, 150)).join('\n   '));
      // quitar y deshacer
      await p.click('[data-h=cat] [data-accion=quitarPres]'); await p.waitForTimeout(250);
      console.log(n, 'quitada   ', JSON.stringify(await est()));
      await p.evaluate(() => document.activeElement.blur()); await p.keyboard.press('Control+z'); await p.waitForTimeout(250);
      console.log(n, 'deshecho  ', JSON.stringify(await est()));
      // sellado: el efecto no se ve
      await p.click('.interruptor >> nth=0'); await p.waitForTimeout(250);
      console.log(n, 'sellado efecto:', JSON.stringify(await p.evaluate(() => document.querySelector('[data-h=cat] [data-presefecto]').textContent)));
      // revelación, paso priors
      await p.goto('http://localhost:8793/#revelacion'); await p.waitForTimeout(400);
      console.log(n, 'revelación:', await p.evaluate(() => document.querySelector('.rev__pres')?.textContent));
    }
    console.log(n, 'errors', errs);
    await p.close();
  }
  await b.close();
})();
