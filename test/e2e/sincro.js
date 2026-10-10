// «Copiar enlace del caso»: llevar un caso a otro navegador, con notas y sello; reemplazo con confirmación.
const { chromium } = require('playwright-core');
const zlib = require('zlib');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.HOME + '/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome' });
  const B = 'http://localhost:8793/';
  const nuevo = async w => {
    const ctx = await b.newContext({ viewport: { width: w, height: 844 }, permissions: ['clipboard-read', 'clipboard-write'] });
    const p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
    await p.goto(B + '#taller', { waitUntil: 'networkidle' }); return p;
  };
  const menu = async (p, a) => { await p.click('.barra .menu > summary'); await p.click('[data-accion=' + a + ']'); await p.waitForTimeout(300); };
  const elegir = async (p, t) => { const id = await p.evaluate(t => [...document.querySelectorAll('optgroup[label="Tus casos"] option')].find(o => o.textContent.includes(t)).value, t); await p.selectOption('select[data-accion=elegir]', id); await p.waitForTimeout(250); };
  const urna = p => p.evaluate(() => { const c = JSON.parse(localStorage.getItem('statera.v1')).casos.filter(c => c.plantilla === 'urna'); const u = c[c.length - 1]; return { n: c.length, lik: JSON.stringify(u.evidencia[0].lik), nota: u.evidencia[0].desc.slice(0, 12), sellado: u.sellado }; });

  const A = await nuevo(390);
  await elegir(A, 'urna');
  await (await A.$$('.ev .ev__fila'))[0].$('.ficha[data-nivel=e8]').then(f => f.click());
  await A.fill('.ev__desc', 'Nota desde A');
  await A.click('.interruptor'); await A.waitForTimeout(200);
  // menú dentro de pantalla en celular
  await A.click('.barra .menu > summary'); await A.waitForTimeout(150);
  const caja = await A.evaluate(() => { const r = document.querySelector('.menu__lista').getBoundingClientRect(); return { l: Math.round(r.left), r: Math.round(r.right), vw: innerWidth }; });
  console.log('menú 390:', JSON.stringify(caja), caja.l >= 0 && caja.r <= caja.vw ? 'OK' : 'FUERA');
  await A.screenshot({ path: require('path').join(__dirname, 'capturas', 'menu390.png') });
  await A.click('.barra .menu > summary');
  await menu(A, 'enlace');
  console.log('aviso:', await A.evaluate(() => document.querySelector('.dlg__t').textContent));
  await A.click('.dlg button[value=si]');
  const url1 = await A.evaluate(() => navigator.clipboard.readText());
  console.log('largo del enlace:', url1.length, url1.slice(0, 50));

  const Bp = await nuevo(1440);
  await Bp.goto(url1.replace('#', '?r=1#'), { waitUntil: 'networkidle' }); await Bp.waitForTimeout(600);
  console.log('B recibe:', JSON.stringify(await urna(Bp)), 'velo:', !!(await Bp.$('.velo')), 'hash:', await Bp.evaluate(() => location.hash));

  // A cambia; B ya lo tiene → pregunta y reemplaza
  await A.click('.interruptor'); await A.waitForTimeout(200); await A.click('.dlg button[value=si]'); await A.waitForTimeout(200);
  await (await A.$$('.ev .ev__fila'))[0].$('.ficha[data-nivel=e2]').then(f => f.click()); await A.waitForTimeout(150);
  await menu(A, 'enlace'); await A.click('.dlg button[value=si]');
  const url2 = await A.evaluate(() => navigator.clipboard.readText());
  await Bp.goto(url2.replace('#', '?r=2#'), { waitUntil: 'networkidle' }); await Bp.waitForTimeout(600);
  console.log('pregunta:', await Bp.evaluate(() => document.querySelector('.dlg__t')?.textContent));
  await Bp.click('.dlg button[value=si]'); await Bp.waitForTimeout(300);
  console.log('B reemplazado:', JSON.stringify(await urna(Bp)), 'versiones:', await Bp.evaluate(() => Object.values(JSON.parse(localStorage.getItem('statera.versiones'))).map(l => l.length)));
  // el mismo enlace otra vez: nada que preguntar
  await Bp.goto(url2.replace('#', '?r=3#'), { waitUntil: 'networkidle' }); await Bp.waitForTimeout(600);
  console.log('mismo enlace, diálogo:', !!(await Bp.$('dialog[open]')), JSON.stringify(await urna(Bp)));

  // bomba: 10 MB de ceros comprimidos → rechazado
  const z = zlib.deflateRawSync(Buffer.alloc(10e6, 32)).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  await Bp.goto(B + '?r=4#taller?z=' + z, { waitUntil: 'networkidle' }); await Bp.waitForTimeout(600);
  console.log('bomba:', await Bp.evaluate(() => document.querySelector('.dlg__t')?.textContent));
  console.log('errors', A.errs, Bp.errs);
  await b.close();
})();
