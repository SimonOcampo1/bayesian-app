// Vista matriz: datos × hipótesis, carga por celda, fuerza oculta si sellado, sin desborde en celular.
const { chromium } = require('playwright-core');
const path = require('path');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.HOME + '/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome' });
  for (const [w, h, n] of [[1440, 900, 'd'], [390, 844, 'm']]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: n === 'm' ? 2 : 1 });
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://localhost:8793/#taller', { waitUntil: 'networkidle' });
    await p.evaluate(() => localStorage.clear());
    await p.goto('http://localhost:8793/?r=' + n + '#taller?plantilla=resurreccion', { waitUntil: 'networkidle' }); await p.waitForTimeout(400);
    await p.click('[data-accion=vistaEv][data-v=matriz]'); await p.waitForTimeout(300);
    const info = () => p.evaluate(() => ({
      filas: document.querySelectorAll('.mz__f[data-mz]').length, celdas: document.querySelectorAll('.mz__c').length,
      fz: [...document.querySelectorAll('[data-mzfz]')].map(x => x.textContent).join(' '), sw: document.documentElement.scrollWidth,
      pager: document.querySelector('.pager__r')?.textContent || null }));
    console.log(n, 'matriz     ', JSON.stringify(await info()));
    // cargar: E1 bajo la primera hipótesis → Casi seguro; bajo la última → Casi imposible
    await p.selectOption('.mz__f[data-mz] >> nth=0 >> .mz__c select >> nth=0', 'e8');
    await p.selectOption('.mz__f[data-mz] >> nth=0 >> .mz__c select >> nth=-1', 'e0'); await p.waitForTimeout(200);
    console.log(n, 'cargado    ', JSON.stringify(await info()), await p.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem('statera.v1')).casos.find(c => c.plantilla === 'resurreccion').evidencia[0].lik)));
    // número directo: opción «Número…» → diálogo → Enter
    const lik = i => p.evaluate(i => JSON.stringify(JSON.parse(localStorage.getItem('statera.v1')).casos.find(c => c.plantilla === 'resurreccion').evidencia[i].lik), i);
    const texto = (f, k) => p.evaluate(([f, k]) => { const c = document.querySelectorAll('.mz__f[data-mz]')[f].querySelectorAll('.mz__c')[k]; return [...c.querySelectorAll('.mz__l, .mz__p')].filter(x => getComputedStyle(x).display !== 'none').map(x => x.textContent).join(''); }, [f, k]);
    await p.selectOption('.mz__f[data-mz] >> nth=3 >> .mz__c select >> nth=1', 'num'); await p.waitForTimeout(250);
    console.log(n, 'diálogo    ', await p.evaluate(() => [document.querySelector('.dlg__t')?.textContent, document.activeElement.className]));
    await p.keyboard.type('0,3'); await p.keyboard.press('Enter'); await p.waitForTimeout(250);
    console.log(n, 'número 0,3 ', await lik(3), 'celda:', await texto(3, 1));
    // cancelar no cambia nada
    await p.selectOption('.mz__f[data-mz] >> nth=3 >> .mz__c select >> nth=1', 'num'); await p.waitForTimeout(250);
    await p.keyboard.press('Control+a'); await p.keyboard.type('0,9'); await p.keyboard.press('Escape'); await p.waitForTimeout(250);
    console.log(n, 'cancelado  ', await lik(3), 'celda:', await texto(3, 1));
    if (n === 'd') {
      // dígito en celda enfocada, en porcentaje
      await p.focus('.mz__f[data-mz] >> nth=4 >> .mz__c select >> nth=2'); await p.keyboard.type('75'); await p.keyboard.press('Enter'); await p.waitForTimeout(250);
      console.log(n, 'tecla 75   ', await lik(4), 'celda:', await texto(4, 2), 'foco en la celda:', await p.evaluate(() => !!document.activeElement.dataset.celda));
      // y de vuelta a un nivel por la inicial
      await p.keyboard.type('Ind'); await p.waitForTimeout(200);
      console.log(n, 'a nivel    ', await lik(4));
      await p.waitForTimeout(1200); // que no se junte con la búsqueda por inicial siguiente
    }
    // teclado: celda enfocada + inicial
    if (n === 'd') {
      await p.focus('.mz__f[data-mz] >> nth=1 >> .mz__c select >> nth=0'); await p.keyboard.type('Esp'); await p.waitForTimeout(200);
      console.log(n, 'tecla «Esp»', await p.evaluate(() => document.querySelectorAll('.mz__f[data-mz]')[1].querySelector('.mz__c select').value));
      await p.keyboard.press('Escape');
    }
    if (n === 'd') await p.evaluate(() => window.lenis ? lenis.scrollTo('.seccion', { immediate: true, offset: -80 }) : 0); else await p.evaluate(() => window.scrollTo(0, 0));
    await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(__dirname, 'capturas', 'matriz-' + n + '.png'), fullPage: n === 'm' });
    // deshacer la última celda
    await p.evaluate(() => document.activeElement.blur()); await p.keyboard.press('Control+z'); await p.waitForTimeout(200);
    console.log(n, 'ctrl+z     ', await p.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem('statera.v1')).casos.find(c => c.plantilla === 'resurreccion').evidencia.slice(0, 2).map(e => e.lik))));
    // sellado: sin fuerza
    await p.click('.interruptor'); await p.waitForTimeout(200);
    console.log(n, 'sellado fz ', JSON.stringify((await info()).fz));
    // título → ficha de ese dato; la vista se recuerda
    await p.click('.mz__f[data-mz] >> nth=2 >> .mz__t'); await p.waitForTimeout(400);
    console.log(n, 'a la ficha ', await p.evaluate(() => document.querySelector('.ev__num')?.textContent), await p.evaluate(() => localStorage.getItem('statera.vistaEv')));
    console.log(n, 'errors', errs);
    await p.close();
  }
  // tres tradiciones (35 datos): paginada
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto('http://localhost:8793/?r=t#taller?plantilla=tradiciones', { waitUntil: 'networkidle' });
  await p.click('[data-accion=vistaEv][data-v=matriz]'); await p.waitForTimeout(300);
  console.log('tradiciones', await p.evaluate(() => ({ filas: document.querySelectorAll('.mz__f[data-mz]').length, pager: document.querySelector('.pager__r')?.textContent })));
  await p.mouse.wheel(0, 1400); await p.waitForTimeout(1600);
  await p.screenshot({ path: path.join(__dirname, 'capturas', 'matriz-scroll.png') });
  console.log('cabecera fija bajo mini:', await p.evaluate(() => { const c = document.querySelector('.mz__cab').getBoundingClientRect(), m = document.querySelector('.mini').getBoundingClientRect(); return { cab: Math.round(c.top), mini: Math.round(m.bottom), ok: c.top >= m.bottom - 2 }; }));
  // aceptar sin tocar no redondea: la urna conserva 1/3 exacto
  await p.goto('http://localhost:8793/?r=u#taller?plantilla=urna', { waitUntil: 'networkidle' }); await p.waitForTimeout(300);
  await p.selectOption('.mz__c select >> nth=0', 'num'); await p.waitForTimeout(250);
  const pre = await p.inputValue('.dlg__num'); await p.keyboard.press('Enter'); await p.waitForTimeout(200);
  console.log('opciones con número:', await p.evaluate(() => { const s = document.querySelector('.mz__c select'); return { valor: s.value, ultimas: [...s.options].slice(-2).map(o => (o.hidden ? '(oculta)' : '') + o.textContent) }; }));
  // elegir «editar» abre el diálogo con el valor
  await p.selectOption('.mz__c select >> nth=0', 'num'); await p.waitForTimeout(250);
  await p.fill('.dlg__num', '0,2'); await p.keyboard.press('Enter'); await p.waitForTimeout(200);
  console.log('editado:', await p.evaluate(() => [JSON.parse(localStorage.getItem('statera.v1')).casos.find(c => c.plantilla === 'urna').evidencia[0].lik.u1.v, [...document.querySelector('.mz__c select').options].slice(-2).map(o => (o.hidden ? '(oculta)' : '') + o.textContent).join(' | ')]));
  // a un nivel: desaparece el número
  await p.selectOption('.mz__c select >> nth=0', 'e6'); await p.waitForTimeout(200);
  console.log('a nivel:', await p.evaluate(() => [...document.querySelector('.mz__c select').options].slice(-1)[0].textContent));
  await p.keyboard.press('Control+z'); await p.keyboard.press('Control+z'); await p.waitForTimeout(200); // vuelve a 1/3
  await p.selectOption('.mz__c select >> nth=0', 'num'); await p.waitForTimeout(250);
  const pre2 = await p.inputValue('.dlg__num'); await p.keyboard.press('Enter'); await p.waitForTimeout(200);
  console.log('urna sin tocar:', pre2, '→', await p.evaluate(() => JSON.parse(localStorage.getItem('statera.v1')).casos.find(c => c.plantilla === 'urna').evidencia[0].lik.u1.v));
  await b.close();
})();
