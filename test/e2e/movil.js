const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.HOME + '/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome' });
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  const D = require('path').join(__dirname, 'capturas') + '/';
  await p.goto('http://localhost:8793/#taller', { waitUntil: 'networkidle' });
  await p.evaluate(() => localStorage.clear()); await p.reload({ waitUntil: 'networkidle' });
  // descripción completa
  console.log('desc completa:', await p.evaluate(() => { const t = document.querySelector('.caso-cab__desc'); return t.scrollHeight <= t.clientHeight + 2; }));
  await p.screenshot({ path: D + 'm-hero.png' });
  // pestañas con flechas
  await p.evaluate(() => document.querySelector('.tabpag').scrollIntoView({ block: 'center' }));
  await p.click('.tabpag .ico:last-child'); await p.waitForTimeout(200);
  console.log('tabpag:', await p.evaluate(() => document.querySelector('.tabpag__t').textContent));
  // lista de datos paginada
  await p.evaluate(() => document.querySelector('.md').scrollIntoView({ block: 'start' })); await p.waitForTimeout(300);
  console.log('lista:', await p.evaluate(() => ({ items: document.querySelectorAll('.li').length, rango: document.querySelector('.pager__r')?.textContent, sw: document.documentElement.scrollWidth })));
  await p.screenshot({ path: D + 'm-lista.png' });
  // hipótesis y paleta
  await p.click('[data-accion=tab][data-t=hip]'); await p.waitForTimeout(300);
  await p.click('.paleta > summary'); await p.waitForTimeout(250);
  const pr = await p.evaluate(() => { const x = document.querySelector('.paleta[open] .paleta__grid').getBoundingClientRect(); return [Math.round(x.left), Math.round(x.right)]; });
  console.log('paleta [izq, der]:', pr);
  await p.screenshot({ path: D + 'm-hip.png' });
  await p.click('.paleta[open] .paleta__c:nth-child(6)'); await p.waitForTimeout(250);
  console.log('color nuevo:', await p.evaluate(() => JSON.parse(localStorage.getItem('statera.v1')).casos.find(c => c.titulo === 'Las tres tradiciones').hipotesis[0].color));
  // detalle de hipótesis
  await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(300);
  await p.click('.dist-g__t'); await p.waitForTimeout(500);
  await p.screenshot({ path: D + 'm-modal.png' });
  await p.click('.mh__cerrar'); await p.waitForTimeout(400);
  console.log('modal cerrado:', await p.evaluate(() => !document.querySelector('.mh')));
  // revelación: revisión
  await p.goto('http://localhost:8793/#revelacion'); await p.waitForTimeout(300);
  await p.click('[data-accion=pasoAdelante]'); await p.waitForTimeout(300);
  await p.screenshot({ path: D + 'm-revision.png' });
  console.log('revisión filas:', await p.evaluate(() => document.querySelectorAll('.rv').length), 'sw', await p.evaluate(() => document.documentElement.scrollWidth));
  await p.click('.rv [data-accion=editarDato]'); await p.waitForTimeout(400);
  console.log('editar →', await p.evaluate(() => location.hash + ' sel=' + document.querySelector('.li.on .li__n')?.textContent));
  console.log('errors', errs);
  await b.close();
})();
