const { chromium } = require('playwright-core');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.HOME + '/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome' });
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  const B = 'http://localhost:8793/';
  await p.goto(B + '#taller', { waitUntil: 'networkidle' }); await p.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
  const info = () => p.evaluate(() => ({ hash: location.hash, caso: document.querySelector('select[data-accion=elegir]').selectedOptions[0].textContent, dato: document.querySelector('.ev__num')?.textContent + ' ' + document.querySelector('.ev__titulo')?.value, volver: document.querySelector('.volver')?.outerHTML || null, casos: JSON.parse(localStorage.getItem('statera.v1')).casos.length }));
  const ir = async h => { await p.goto(B + 'index.html?r=' + Math.random() + h, { waitUntil: 'networkidle' }); await p.waitForTimeout(900); return info(); };
  console.log('1', await ir('#taller?plantilla=tradiciones&dato=ii1&volver=' + encodeURIComponent('https://example.org/cuestiones/ii-1.html') + '&origen=Disputationes'));
  // pesar algo y volver a entrar: debe retomar el mismo caso
  await (await p.$$('.ev .ev__fila'))[0].$('.ficha[data-nivel=e6]').then(f => f.click()); await p.waitForTimeout(200);
  console.log('2', await ir('#taller?plantilla=tradiciones&dato=v2'));
  console.log('   peso conservado:', await p.evaluate(() => JSON.parse(localStorage.getItem('statera.v1')).casos.filter(c => c.plantilla === 'tradiciones').length + ' caso(s), ii1 cat = ' + JSON.stringify(JSON.parse(localStorage.getItem('statera.v1')).casos.find(c => c.plantilla === 'tradiciones').evidencia.find(e => e.id === 'ii1').lik)));
  console.log('3 js:', await ir('#taller?plantilla=urna&volver=' + encodeURIComponent('javascript:alert(1)')));
  const caso = { titulo: 'Caso externo', hipotesis: [{ nombre: 'A', prior: { v: 0.3 } }, { nombre: 'B' }], evidencia: [{ titulo: 'Un dato', nota: 'x', lik: {} }] };
  const b64 = Buffer.from(JSON.stringify(caso)).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  console.log('4 caso:', await ir('#taller?caso=' + b64));
  console.log('5 malo:', await ir('#taller?caso=noesjson'), await p.evaluate(() => document.querySelector('.dlg__t')?.textContent));
  console.log('errors', errs);
  await b.close();
})();
