// Notas del dato: vista previa en la ficha; leer y escribir en la ventana (texto enriquecido, referencia, borrador);
// ventana con scroll interno; saneado del HTML; informe; migración del formato viejo.
const { chromium } = require('playwright-core');
const path = require('path'), fs = require('fs');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.HOME + '/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome' });
  for (const [w, h, n] of [[1440, 900, 'd'], [390, 844, 'm']]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: n === 'm' ? 2 : 1, acceptDownloads: true });
    const errs = [], alertas = []; p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => { alertas.push(d.message()); d.dismiss(); });
    await p.goto('http://localhost:8793/#taller', { waitUntil: 'networkidle' }); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('statera.vistaEv', 'ficha'); });
    await p.goto('http://localhost:8793/?r=' + n + '#taller?plantilla=tradiciones&dato=ii1', { waitUntil: 'networkidle' }); await p.waitForTimeout(400);
    const notas = () => p.evaluate(() => JSON.parse(localStorage.getItem('statera.v1')).casos.find(c => c.plantilla === 'tradiciones').evidencia.find(e => e.id === 'ii1').notas);
    // nueva nota: negrita con atajo, lista con la barra, Ctrl+Enter
    await p.click('[data-accion=notaNueva]'); await p.waitForTimeout(500);
    console.log(n, 'editor   ', await p.evaluate(() => [!!document.querySelector('dialog.mh--nota .rt__campo'), document.activeElement.classList.contains('rt__campo'), document.querySelectorAll('.rt__btn').length]));
    await p.keyboard.type('Calcedonia, ');
    await p.keyboard.press('Control+b'); await p.keyboard.type('canon 28'); await p.keyboard.press('Control+b');
    await p.keyboard.type(': pesa contra el primado de jurisdicción.'); await p.keyboard.press('Enter');
    await p.click('.rt__btn--insertUnorderedList'); await p.keyboard.type('contra: Roma no lo recibe'); await p.keyboard.press('Enter'); await p.keyboard.type('a favor: León protesta');
    await p.keyboard.press('Control+Enter'); await p.waitForTimeout(400);
    let ns = await notas();
    console.log(n, 'guardada ', JSON.stringify(ns.map(x => x.html)), '| texto:', JSON.stringify(ns[0].texto));
    // borrador: se cierra sin guardar y vuelve
    await p.click('[data-accion=notaNueva]'); await p.waitForTimeout(400); await p.keyboard.type('Borrador a medias'); await p.keyboard.press('Escape'); await p.waitForTimeout(400);
    console.log(n, 'borrador ', await p.evaluate(() => [!!document.querySelector('dialog[open]'), document.querySelector('[data-accion=notaNueva]').textContent]));
    await p.click('[data-accion=notaNueva]'); await p.waitForTimeout(400);
    console.log(n, '  vuelve ', await p.evaluate(() => document.querySelector('.rt__campo').textContent));
    // con referencia, y muy larga
    await p.click('[data-accion=notaConRef]'); await p.waitForTimeout(200); await p.keyboard.type('Denzinger 363');
    await p.fill('[data-borrador=url]', 'https://example.org/dh363');
    await p.click('.rt__campo'); await p.keyboard.press('Control+End');
    for (let i = 0; i < 25; i++) { await p.keyboard.press('Enter'); await p.keyboard.type('Párrafo ' + (i + 1) + ' de una nota muy larga sobre Hormisdas y la fórmula de 519.'); }
    const alto = await p.evaluate(() => { const d = document.querySelector('dialog.mh'); return { dlg: Math.round(d.getBoundingClientRect().height), vh: innerHeight, campo: Math.round(document.querySelector('.rt__campo').getBoundingClientRect().height), scroll: document.querySelector('.rt__campo').scrollHeight > document.querySelector('.rt__campo').clientHeight }; });
    console.log(n, 'larga    ', JSON.stringify(alto), alto.dlg <= alto.vh ? 'cabe' : 'SE PASA');
    await p.screenshot({ path: path.join(__dirname, 'capturas', 'nota-editor-' + n + '.png') });
    await p.click('[data-accion=notaGuardar]'); await p.waitForTimeout(400);
    console.log(n, 'abrir    ', await p.evaluate(() => { const is = [...document.querySelectorAll('.nota-p__abrir')]; return is.length + ' íconos, en columna: ' + (new Set(is.map(i => Math.round(i.getBoundingClientRect().left))).size === 1); }));
    console.log(n, 'previas  ', await p.evaluate(() => [...document.querySelectorAll('.nota-p__t')].map(t => Math.round(t.getBoundingClientRect().height)).join(',') + ' px (2 renglones como máximo)'));
    await p.evaluate(() => window.lenis ? lenis.scrollTo('.notas', { immediate: true, offset: -260 }) : 0); await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(__dirname, 'capturas', 'notas-' + n + '.png') });
    // leer: la ventana con scroll interno
    await p.click('.nota-p >> nth=0'); await p.waitForTimeout(500);
    console.log(n, 'leer     ', await p.evaluate(() => { const d = document.querySelector('dialog.mh'), cu = d.querySelector('.nota__cuerpo'), bt = d.querySelector('[data-accion=notaEditar]').getBoundingClientRect();
      return { titulo: d.querySelector('.mh__eti').textContent, ref: d.querySelector('.nota__ref')?.textContent, alto: Math.round(d.getBoundingClientRect().height), tope: Math.round(Math.min(innerHeight * (innerWidth <= 640 ? .86 : .84), 720)),
        cuerpoDesplaza: cu.scrollHeight > cu.clientHeight, desvanece: cu.classList.contains('mas-abajo'), botonesVisibles: bt.bottom <= innerHeight && bt.top >= 0 }; }));
    await p.evaluate(() => { const cu = document.querySelector('dialog .nota__cuerpo'); cu.scrollTop = cu.scrollHeight; }); await p.waitForTimeout(200);
    console.log(n, '  al final', await p.evaluate(() => document.querySelector('dialog .nota__cuerpo').classList.contains('mas-abajo') ? 'sigue desvanecido' : 'sin desvanecido'));
    await p.screenshot({ path: path.join(__dirname, 'capturas', 'nota-leer-' + n + '.png') });
    await p.keyboard.press('Escape'); await p.waitForTimeout(400);
    if (n === 'd') {
      // editar la primera (la de la lista)
      await p.click('.nota-p >> nth=1'); await p.waitForTimeout(400);
      console.log(n, 'formato  ', await p.evaluate(() => [document.querySelectorAll('dialog .nota__cuerpo b').length, document.querySelectorAll('dialog .nota__cuerpo li').length]));
      await p.click('dialog [data-accion=notaEditar]'); await p.waitForTimeout(500);
      await p.keyboard.type(' (ver Ormisda, ep. 7)'); await p.click('[data-accion=notaGuardar]'); await p.waitForTimeout(400);
      ns = await notas();
      console.log(n, 'editada  ', JSON.stringify(ns.map(x => !!x.ed)), ns.find(x => x.ed).texto.slice(-22));
      // quitar desde la ventana y deshacer
      await p.click('.nota-p >> nth=0'); await p.waitForTimeout(400); await p.click('dialog [data-accion=notaQuitar]'); await p.waitForTimeout(400);
      await p.click('.dlg button[value=si]'); await p.waitForTimeout(500);
      console.log(n, 'quitada  ', (await notas()).length);
      await p.evaluate(() => document.activeElement.blur()); await p.keyboard.press('Control+z'); await p.waitForTimeout(300);
      console.log(n, 'deshecho ', (await notas()).length);
      // borrar desde el editor: una guardada (se deshace), una nueva con texto (pide confirmar), una nueva vacía
      const antes = (await notas()).length;
      await p.click('.nota-p >> nth=0'); await p.waitForTimeout(400); await p.click('dialog [data-accion=notaEditar]'); await p.waitForTimeout(500);
      await p.screenshot({ path: path.join(__dirname, 'capturas', 'nota-borrar-' + n + '.png') });
      await p.click('dialog [data-accion=notaBorrar]'); await p.waitForTimeout(400);
      console.log(n, 'borrar   pide:', await p.evaluate(() => [document.querySelector('.dlg__t')?.textContent, document.querySelectorAll('dialog[open]').length]));
      await p.click('.dlg button[value=no]'); await p.waitForTimeout(400);
      console.log(n, '         cancelar no borra:', (await notas()).length, '· el editor sigue:', await p.evaluate(() => !!document.querySelector('dialog.mh--nota[open]')));
      await p.click('dialog [data-accion=notaBorrar]'); await p.waitForTimeout(400);
      await p.screenshot({ path: path.join(__dirname, 'capturas', 'nota-confirma-' + n + '.png') });
      await p.click('.dlg button[value=si]'); await p.waitForTimeout(500);
      console.log(n, '         guardada:', antes, '→', (await notas()).length, '· ventana abierta:', await p.evaluate(() => !!document.querySelector('dialog[open]')));
      await p.evaluate(() => document.activeElement.blur()); await p.keyboard.press('Control+z'); await p.waitForTimeout(300);
      console.log(n, '         deshecho:', (await notas()).length);
      await p.click('[data-accion=notaNueva]'); await p.waitForTimeout(400); await p.keyboard.type('algo a medias');
      await p.click('dialog [data-accion=notaBorrar]'); await p.waitForTimeout(400);
      console.log(n, '         nueva con texto pide:', await p.evaluate(() => document.querySelector('.dlg__t')?.textContent));
      await p.click('.dlg button[value=si]'); await p.waitForTimeout(500);
      console.log(n, '         descartada:', await p.evaluate(() => [!!document.querySelector('dialog[open]'), document.querySelector('[data-accion=notaNueva]').textContent]), (await notas()).length);
      await p.click('[data-accion=notaNueva]'); await p.waitForTimeout(400);
      console.log(n, '         la próxima arranca vacía:', JSON.stringify(await p.evaluate(() => document.querySelector('.rt__campo').textContent)));
      await p.click('dialog [data-accion=notaBorrar]'); await p.waitForTimeout(400);
      console.log(n, '         vacía, sin preguntar:', await p.evaluate(() => !document.querySelector('dialog[open]')));
      // HTML malicioso en una nota guardada (p. ej. llegada por enlace): queda inofensivo
      const cs = await p.evaluate(() => JSON.parse(localStorage.getItem('statera.v1')).casos.find(c => c.plantilla === 'tradiciones'));
      cs.evidencia.find(e => e.id === 'ii1').notas.push({ id: 'mala', t: new Date().toISOString(), texto: 'x', html: '<img src=x onerror="alert(1)"><b onclick="alert(2)" style="color:red">ok</b><script>alert(3)</script><a href="javascript:alert(4)">enlace</a><iframe src="x"></iframe>' });
      const b64 = Buffer.from(JSON.stringify(cs)).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      const p2 = await (await b.newContext()).newPage(); const al2 = []; p2.on('dialog', d => { al2.push(d.message()); d.dismiss(); });
      await p2.goto('http://localhost:8793/?x=1#taller?caso=' + b64 + '&dato=ii1', { waitUntil: 'networkidle' }); await p2.waitForTimeout(500);
      const guardado = await p2.evaluate(() => JSON.parse(localStorage.getItem('statera.v1')).casos.filter(c => c.titulo === 'Las tres tradiciones').pop().evidencia.find(e => e.id === 'ii1').notas.find(x => x.texto.indexOf('ok') >= 0 || x.html.indexOf('ok') >= 0).html);
      await p2.evaluate(() => [...document.querySelectorAll('.nota-p')].pop().click()); await p2.waitForTimeout(500);
      console.log(n, 'saneado  ', JSON.stringify(guardado), '| alertas:', JSON.stringify(al2), '| en la ventana:', await p2.evaluate(() => document.querySelector('dialog .nota__cuerpo')?.innerHTML));
      // informe
      const [d] = await Promise.all([p.waitForEvent('download'), (async () => { await p.click('.barra .menu > summary'); await p.click('[data-accion=markdown]'); })()]);
      const md = fs.readFileSync(await d.path(), 'utf8'), i = md.indexOf('### E7');
      console.log(n, 'informe\n' + md.slice(i, i + 2200).split('\n').filter(l => /^\s*(- |\d+\.|Notas)/.test(l)).slice(0, 6).map(l => '            ' + l.slice(0, 110)).join('\n'));
      // migración del formato viejo (nota única + fuentes)
      await p.evaluate(() => {
        const s = JSON.parse(localStorage.getItem('statera.v1')), c = s.casos.find(c => c.plantilla === 'urna');
        c.evidencia[0].nota = c.evidencia[0].desc; delete c.evidencia[0].desc; delete c.evidencia[0].notas;
        c.evidencia[1].nota = 'Mi razón propia'; c.evidencia[1].fuentes = [{ cita: 'Climenhaga 2020', lugar: 'p. 3', url: 'https://doi.org/x' }]; delete c.evidencia[1].notas;
        localStorage.setItem('statera.v1', JSON.stringify(s));
      });
      await p.goto('http://localhost:8793/?m=1#taller', { waitUntil: 'networkidle' }); await p.waitForTimeout(300);
      console.log(n, 'migrado  ', await p.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem('statera.v1')).casos.find(c => c.plantilla === 'urna').evidencia.map(e => ({ desc: (e.desc || '').slice(0, 12), nota: e.nota, fuentes: e.fuentes, notas: e.notas.map(x => x.texto + (x.ref ? ' [' + x.ref.cita + ']' : '')) })))));
    }
    console.log(n, 'sw', await p.evaluate(() => document.documentElement.scrollWidth), 'alertas', JSON.stringify(alertas), 'errors', errs);
    await p.close();
  }
  await b.close();
})();
