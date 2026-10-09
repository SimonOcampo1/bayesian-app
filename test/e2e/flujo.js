const { chromium } = require('playwright-core');
const D = require('path').join(__dirname, 'capturas') + '/';
(async () => {
  const b = await chromium.launch({ executablePath: process.env.HOME + '/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome' });
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type()==='error' && errs.push(m.text()));
  p.on('dialog', d => d.accept());
  await p.goto('http://localhost:8793/#taller', { waitUntil: 'networkidle' });
  await p.evaluate(() => localStorage.clear()); await p.reload({ waitUntil: 'networkidle' });
  // elegir teísmo
  const id = await p.evaluate(() => [...document.querySelectorAll('select[data-accion=elegir] option')].find(o => o.textContent.includes('Existe Dios')).value);
  await p.selectOption('select[data-accion=elegir]', id);
  // pesar: para cada dato, elegir niveles por fila
  const plan = [['e6','e3','e5'],['e6','e4','e5'],['e6','e1','e4'],['e6','e3','e5'],['e5','e3','e7'],['e3','e7','e4'],['e3','e6','e4'],['e6','e4','e5'],['e5','e2','e4']];
  const nLi = (await p.$$('.li')).length;
  const evs = { length: nLi };
  for (let k = 0; k < nLi; k++) {
    await (await p.$$('.li'))[k].click(); await p.waitForTimeout(60);
    const filas = await p.$$('.ev .ev__fila');
    for (let i = 0; i < filas.length; i++) await (await filas[i].$(`.ficha[data-nivel=${plan[k][i]}]`)).click();
    if (k === 5) await (await (await p.$$('.ev .ev__fila'))[0].$('.ficha[data-nivel=ex]')).click();
  }
  await (await p.$$('.li'))[5].click();
  await p.waitForTimeout(300);
  await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(600); await p.screenshot({ path: D + 'f1-taller.png' });
  await p.screenshot({ path: D + 'f1-taller-full.png', fullPage: true });
  const res = await p.evaluate(() => [...document.querySelectorAll('.dist-g__t, .ley')].map(x => x.innerText.replace(/\n/g,' | ')));
  console.log('post:', res);
  // revelación
  await p.goto('http://localhost:8793/#revelacion'); await p.waitForTimeout(400);
  await p.screenshot({ path: D + 'f2-priors.png' });
  await p.click('[data-accion=pasoAdelante]'); await p.waitForTimeout(300);
  await p.screenshot({ path: D + 'f3-revision.png', fullPage: true });
  const nE = evs.length;
  await p.click('[data-accion=pasoAdelante]'); await p.waitForTimeout(200);
  await p.click('[data-accion=intuH]'); await p.waitForTimeout(200);
  await p.screenshot({ path: D + 'f4-intu.png' });
  await p.click('[data-accion=revelar]'); await p.waitForTimeout(2800);
  await p.screenshot({ path: D + 'f5-revelado.png', fullPage: true });
  // ajuste posterior → bitácora
  await p.goto('http://localhost:8793/#taller'); await p.waitForTimeout(400);
  await (await p.$$('.li'))[0].click(); await (await (await p.$$('.ev .ev__fila'))[1].$('.ficha[data-nivel=e5]')).click();
  await p.click('[data-accion=resTab][data-t=bit]'); await p.waitForTimeout(200);
  await p.screenshot({ path: D + 'f5b-bit.png' });
  await p.evaluate(() => window.scrollTo(0, 900)); await p.waitForTimeout(500); await p.screenshot({ path: D + 'f5c-mini.png' });
  const bit = await p.evaluate(() => document.querySelector('.hero__panel')?.innerText);
  console.log('bitacora:', bit);
  await p.goto('http://localhost:8793/#enciclopedia/estructura'); await p.waitForTimeout(500);
  await p.screenshot({ path: D + 'f6-enc.png' });
  await p.goto('http://localhost:8793/#enciclopedia/escalas'); await p.waitForTimeout(500);
  await p.screenshot({ path: D + 'f7-escalas.png' });
  await p.setViewportSize({ width: 390, height: 844 });
  await p.goto('http://localhost:8793/#taller'); await p.waitForTimeout(500);
  await p.screenshot({ path: D + 'f8-movil.png', fullPage: false });
  await p.screenshot({ path: D + 'f9-movil-full.png', fullPage: true });
  const ancho = await p.evaluate(() => document.documentElement.scrollWidth);
  console.log('scrollWidth movil:', ancho);
  console.log('errors:', JSON.stringify(errs));
  await b.close();
})();
