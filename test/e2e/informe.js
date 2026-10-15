// Informe: Markdown descargado y hoja de impresión (PDF); sellado, sin nada derivado.
const { chromium } = require('playwright-core');
const fs = require('fs'), path = require('path');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.HOME + '/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome' });
  const p = await b.newPage({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8793/#taller?plantilla=resurreccion', { waitUntil: 'networkidle' });
  await p.evaluate(() => { localStorage.clear(); window.print = () => {}; }); await p.goto('http://localhost:8793/?r=1#taller?plantilla=resurreccion', { waitUntil: 'networkidle' });
  await p.evaluate(() => { window.print = () => {}; });
  const menu = async a => { await p.click('.barra .menu > summary'); await p.click('[data-accion=' + a + ']'); await p.waitForTimeout(250); };
  const md = async () => { const [d] = await Promise.all([p.waitForEvent('download'), menu('markdown')]); return { nombre: d.suggestedFilename(), texto: fs.readFileSync(await d.path(), 'utf8') }; };
  const a = await md();
  console.log(a.nombre, a.texto.length, 'chars');
  console.log(a.texto.split('\n').slice(0, 22).join('\n'));
  await p.click('[data-accion=compartir]'); await p.waitForTimeout(300); await p.click('.dlg__acc button[value=pdf]'); await p.waitForTimeout(250);
  console.log('hoja armada:', !!(await p.$('.informe')), 'título:', await p.title());
  await p.pdf({ path: path.join(__dirname, 'capturas', 'informe.pdf'), format: 'A4' });
  console.log('tras imprimir:', !!(await p.$('.informe')), await p.title());
  // sellado: sin resultado ni fuerzas
  await p.click('.interruptor'); await p.waitForTimeout(200);
  const s = await md();
  console.log('sellado: resultado', s.texto.includes('## Resultado'), '· fuerzas', /Favorece a|No discrimina/.test(s.texto), '· cabecera', s.texto.includes('resultado sellado'));
  console.log('errors', errs);
  await b.close();
})();
