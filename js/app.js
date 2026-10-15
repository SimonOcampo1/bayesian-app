/* La interfaz. Tres vistas sobre el mismo caso: el Taller (todo a la vista),
   la Revelación (un dato por vez, resultado sellado) y la Enciclopedia.

   Dos clases de repintado: `pintar()` rehace la vista entera (cambio de
   estructura: caso, hipótesis o datos agregados o quitados); `refrescar()`
   sólo actualiza lo derivado (resultados, fuerzas, selección de niveles) y no
   toca los campos de texto, para no robar el foco mientras se escribe. */

(function () {
  'use strict';

  var CLAVE = 'statera.v1';

  /* Desplazamiento suave: Lenis con los mismos parámetros que disputationes y
     la Encyclopaedia Theologica. Sin GSAP, lo mueve su propio requestAnimationFrame.
     Si el CDN no carga (sin red), queda el desplazamiento nativo. */
  var lenis = null;
  if (typeof Lenis !== 'undefined') {
    lenis = new Lenis({
      duration: 1.4,
      easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
      smoothWheel: true,
      smoothTouch: false
    });
    window.lenis = lenis;
    (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(performance.now());

    // Si se agarra la barra de scroll nativa en medio de un scrollTo, el SO y
    // Lenis se pelean cuadro a cuadro. Un clic a la derecha de clientWidth cae
    // sobre la barra: Lenis se detiene y le cede el arrastre al navegador.
    document.addEventListener('pointerdown', function (e) {
      if (e.clientX > document.documentElement.clientWidth) lenis.stop();
    });
    ['pointerup', 'pointercancel'].forEach(function (t) {
      document.addEventListener(t, function () { lenis.start(); });
    });
  }

  /* Todo desplazamiento programático pasa por acá, para que Lenis no se desincronice.
     destino: un número (y) o un elemento; inmediato: sin animación. */
  function desplazar(destino, inmediato, offset) {
    if (lenis) { lenis.resize(); return lenis.scrollTo(destino, { immediate: !!inmediato, offset: offset || 0, force: true }); }
    if (typeof destino === 'number') window.scrollTo(0, destino);
    else window.scrollTo({ top: destino.getBoundingClientRect().top + window.scrollY + (offset || 0), behavior: inmediato ? 'auto' : 'smooth' });
  }
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ── Estado ─────────────────────────────────────────────────────── */

  var primeraVez = false;
  try { primeraVez = !localStorage.getItem('statera.v1') && !localStorage.getItem('statera.recorrido'); } catch (e) {}
  var estado = cargar();
  var volverGuardado = null;
  try { volverGuardado = JSON.parse(sessionStorage.getItem('statera.volver')); } catch (e) {}
  var vistaEv = 'ficha';
  try { vistaEv = { matriz: 'matriz', red: 'red' }[localStorage.getItem('statera.vistaEv')] || 'ficha'; } catch (e) {}
  var ui = { filtro: 'todos', vistaEv: vistaEv, vista: 'taller', paso: 0, encId: 'teorema', encQ: '', tab: 'ev', resTab: 'tray', sel: null, pagina: null, encSec: null, revPag: 0, irADato: false, volver: volverGuardado, recienRevelado: false };

  function uid() { return 'x' + Math.random().toString(36).slice(2, 9); }
  function clonar(o) { return JSON.parse(JSON.stringify(o)); }

  function desdePlantilla(p) {
    var c = clonar(p);
    if (p.id && !c.plantilla) c.plantilla = p.id; // de qué plantilla salió: sirve para reiniciar
    c.id = uid();
    c.hipotesis.forEach(function (h) { if (!h.id) h.id = uid(); });
    c.evidencia.forEach(function (e) { if (!e.id) e.id = uid(); });
    return c;
  }

  function cargar() {
    try {
      var s = JSON.parse(localStorage.getItem(CLAVE));
      if (s && s.casos && s.casos.length) { s.casos.forEach(migrarNotas); return s; }
    } catch (e) { /* almacenamiento bloqueado o corrupto: se arranca de cero */ }
    var casos = CASOS.plantillas.map(desdePlantilla);
    return { casos: casos, actual: casos[casos.length - 1].id };
  }

  /* Historia. Deshacer y rehacer viven en memoria (la pestaña); cada paso es
     la lista de casos entera, serializada. Lo que se escribe de corrido en un
     mismo campo cuenta como un solo paso. Las versiones, en cambio, persisten
     aparte (`statera.versiones`): una por caso cada diez minutos de trabajo. */
  var deshacer = [], rehacer = [], previo = JSON.stringify(estado.casos), ultGrupo = null, tGrupo = 0;
  var VERS = 'statera.versiones', CADA = 10 * 60 * 1000, MAX_VERS = 20;
  var vers = {};
  try { vers = JSON.parse(localStorage.getItem(VERS)) || {}; } catch (e) {}
  Object.keys(vers).forEach(function (id) { if (!estado.casos.some(function (x) { return x.id === id; })) delete vers[id]; });

  /* Calibración personal: la intuición declarada contra el resultado, caso por
     caso. Aparte de los casos (`statera.calibracion`), para que sobreviva a
     resellar o borrar el caso. Cuenta sólo la primera revelación de cada uno:
     las siguientes ya se hicieron sabiendo el resultado. */
  var CALIB = 'statera.calibracion', calib = null;
  try { calib = JSON.parse(localStorage.getItem(CALIB)); } catch (e) {}
  function registroCalib(c) {
    var it = c.intuicion, rv = c.revelado, ih = it && rv && rv.post ? c.hipotesis.findIndex(function (h) { return h.id === it.h; }) : -1;
    if (ih < 0 || rv.post[ih] == null) return null;
    return { caso: c.id, titulo: c.titulo, t: rv.t, hip: c.hipotesis[ih].nombre, color: c.hipotesis[ih].color,
      esp: ESCALAS.nivel('credencia', it.n || 'c5').p, real: rv.post[ih], acerto: rv.post[ih] === Math.max.apply(null, rv.post) };
  }
  function guardarCalib() { try { localStorage.setItem(CALIB, JSON.stringify(calib)); } catch (e) {} }
  function anotarCalib(c) {
    if (calib.some(function (x) { return x.caso === c.id; })) return;
    var x = registroCalib(c);
    if (x) { calib.push(x); guardarCalib(); }
  }
  if (!Array.isArray(calib)) { calib = []; estado.casos.forEach(anotarCalib); guardarCalib(); } // lo ya revelado antes de que existiera

  function persistir() {
    try { localStorage.setItem(CLAVE, '{"casos":' + previo + ',"actual":' + JSON.stringify(estado.actual) + '}'); } catch (e) { /* sin persistencia */ }
  }
  persistir(); // lo cargado ya está migrado: queda guardado en el formato de ahora

  /* grupo: el campo que se está escribiendo, para juntar las teclas en un paso. */
  /* Antes cada dato tenía una sola «nota» (que en las plantillas era su
     descripción) y «fuentes» aparte. Ahora: `desc`, qué es el dato, y
     `notas`, las de quien pesa, fechadas, cada una con referencia opcional.
     Lo que era texto de la plantilla pasa a la descripción; lo propio, a notas. */
  function migrarNotas(c) {
    var p = plantillaDe(c), t0 = new Date().toISOString();
    (c.evidencia || []).forEach(function (e) {
      var pe = p && p.evidencia.filter(function (x) { return x.id === e.id; })[0];
      if (!Array.isArray(e.notas)) e.notas = [];
      if (typeof e.desc !== 'string') e.desc = (pe && pe.desc) || '';
      if (typeof e.nota === 'string') {
        var txt = e.nota.trim();
        if (txt && !(pe && pe.desc === e.nota)) e.notas.push({ id: uid(), t: t0, texto: txt });
        delete e.nota;
      }
      if (Array.isArray(e.fuentes)) {
        e.fuentes.forEach(function (f) {
          if (f && ((f.cita || '').trim() || urlOk(f.url))) e.notas.push({ id: uid(), t: t0, texto: (f.lugar || '').trim(), ref: { cita: (f.cita || '').trim(), url: urlOk(f.url) ? f.url : '' } });
        });
        delete e.fuentes;
      }
    });
    return c;
  }
  function conNotas(e) { return !!(e.notas && e.notas.length); }

  function guardar(grupo) {
    var cs = JSON.stringify(estado.casos);
    if (cs !== previo) {
      var t = Date.now();
      if (!grupo || grupo !== ultGrupo || t - tGrupo > 1500) { deshacer.push(previo); if (deshacer.length > 100) deshacer.shift(); }
      ultGrupo = grupo || null; tGrupo = t; rehacer.length = 0;
      var u = vers[estado.actual] && vers[estado.actual][0];
      if (!u || t - Date.parse(u.t) > CADA) {
        var viejo = JSON.parse(previo).filter(function (x) { return x.id === estado.actual; })[0];
        if (viejo && JSON.stringify(viejo) !== JSON.stringify(caso())) versionar(viejo);
      }
      previo = cs;
      botonesHistoria();
    }
    persistir();
  }

  function versionar(c) {
    vers[c.id] = [{ t: new Date().toISOString(), caso: clonar(c) }].concat(vers[c.id] || []).slice(0, MAX_VERS);
    // si no entra, se resignan las más viejas de este caso
    for (;;) {
      try { localStorage.setItem(VERS, JSON.stringify(vers)); return; } catch (e) {
        if (vers[c.id].length <= 1) return;
        vers[c.id].pop();
      }
    }
  }

  function historia(atras) {
    var de = atras ? deshacer : rehacer, a = atras ? rehacer : deshacer;
    if (!de.length) return;
    var ahora = previo;
    a.push(ahora); previo = de.pop(); ultGrupo = null;
    estado.casos = JSON.parse(previo);
    // se muestra el caso que cambió, aunque se estuviera mirando otro
    var antes = {};
    JSON.parse(ahora).forEach(function (x) { antes[x.id] = JSON.stringify(x); });
    var cambio = estado.casos.filter(function (x) { return antes[x.id] !== JSON.stringify(x); })[0];
    if (cambio) estado.actual = cambio.id;
    ui.pagina = null;
    persistir(); pintar();
  }

  function botonesHistoria() {
    $$('[data-accion=deshacer]').forEach(function (b) { b.disabled = !deshacer.length; });
    $$('[data-accion=rehacer]').forEach(function (b) { b.disabled = !rehacer.length; });
  }

  /* Lo que cambia entre una versión y el caso de ahora, en una línea. */
  function diferencias(a, b) {
    var j = function (x) { return JSON.stringify(x || null); }, n = 0;
    a.hipotesis.forEach(function (h) { var g = hip(b, h.id); if (g && j(g.prior) !== j(h.prior)) n++; });
    a.evidencia.forEach(function (e) {
      var f = dato(b, e.id); if (!f) return;
      if ((e.dep || 'ind') !== (f.dep || 'ind')) n++;
      b.hipotesis.forEach(function (h) { if (j((e.lik || {})[h.id]) !== j((f.lik || {})[h.id])) n++; });
    });
    var d = a.evidencia.filter(function (e) { return !dato(b, e.id); }).length + b.evidencia.filter(function (e) { return !dato(a, e.id); }).length;
    var p = [];
    if (n) p.push(n + (n > 1 ? ' pesos' : ' peso'));
    if (d) p.push(d + (d > 1 ? ' datos' : ' dato'));
    if (p.length) return p.join(' y ') + ' distinto' + (n + d > 1 ? 's' : '') + ' de ahora';
    return j(a) === j(b) ? 'igual a ahora' : 'sólo cambian textos';
  }

  function dialogoVersiones(c) {
    var l = vers[c.id] || [];
    pedir({
      titulo: 'Versiones anteriores',
      texto: l.length ? 'Se guarda una cada diez minutos de trabajo y antes de cada reemplazo. Restaurar también se deshace.' :
        'Todavía no hay. Se guarda una cada diez minutos de trabajo sobre el caso.',
      cuerpo: l.length ? '<ol class="vers desplaza">' + l.map(function (v, i) {
        return '<li><button type="submit" class="vers__b" value="' + i + '"><time>' + fecha(v.t) + '</time>' +
          '<span>' + v.caso.evidencia.length + ' datos · ' + esc(diferencias(v.caso, c)) + '</span><b>Restaurar</b></button></li>';
      }).join('') + '</ol>' : '',
      cerrar: 'Cerrar'
    }, function (i) {
      var v = l[+i]; if (!v) return;
      versionar(c);
      var nuevo = clonar(v.caso); nuevo.id = c.id;
      estado.casos[estado.casos.indexOf(c)] = nuevo;
      ui.pagina = null;
      guardar(); pintar();
    });
  }

  function caso() {
    var c = estado.casos.filter(function (x) { return x.id === estado.actual; })[0];
    if (!c) { c = estado.casos[0]; estado.actual = c.id; }
    return c;
  }

  /* La plantilla de la que salió un caso: por el campo guardado o, en casos
     guardados antes de que existiera, por el título. */
  function plantillaDe(c) {
    return CASOS.plantillas.filter(function (p) { return p.id === c.plantilla; })[0] ||
      CASOS.plantillas.filter(function (p) { return p.titulo === c.titulo; })[0] || null;
  }

  /* Vuelve los números a su punto de partida. Textos y notas no se tocan.
     Lo que no está en la plantilla (o si no hay plantilla) queda neutral. */
  function reiniciarValores(c) {
    var p = plantillaDe(c);
    c.hipotesis.forEach(function (h) {
      var ph = p && p.hipotesis.filter(function (x) { return x.id === h.id; })[0];
      h.prior = ph && ph.prior ? clonar(ph.prior) : { n: 'c5' };
      if (h.pres) { h.pres.on = !!(ph && ph.pres && ph.pres.on); if (ph && ph.pres) h.pres.n = ph.pres.n; }
    });
    c.evidencia.forEach(function (e) {
      var pe = p && p.evidencia.filter(function (x) { return x.id === e.id; })[0];
      e.lik = pe ? clonar(pe.lik || {}) : {};
      e.dep = pe ? (pe.dep || 'ind') : 'ind';
      if (pe && pe.cert) e.cert = pe.cert; else delete e.cert;
      if (pe && pe.raiz) e.raiz = pe.raiz; else delete e.raiz;
    });
    anotar(c, 'Valores reiniciados' + (p ? ' a los de la plantilla' : ' a neutral'));
  }

  /* Estructura de la evidencia: un dato puede declarar su raíz (el dato que lo
     gobierna, VII.3). Sus pesos se leen entonces «sabiendo ya la raíz». */
  function raizDe(c, e) { return (e.raiz && e.raiz !== e.id && dato(c, e.raiz)) || null; }
  function hijosDe(c, e) { return c.evidencia.filter(function (x) { return x.raiz === e.id && x !== e; }); }
  function descendientes(c, e) {
    var out = [], pend = [e];
    while (pend.length) hijosDe(c, pend.pop()).forEach(function (h) { if (h !== e && out.indexOf(h) < 0) { out.push(h); pend.push(h); } });
    return out;
  }
  function etiqueta(c, e) { return 'E' + (c.evidencia.indexOf(e) + 1); }

  function hip(c, id) { return c.hipotesis.filter(function (h) { return h.id === id; })[0]; }
  function dato(c, id) { return c.evidencia.filter(function (e) { return e.id === id; })[0]; }

  /* Lo que se cambia después de revelar queda escrito. */
  function anotar(c, texto) {
    if (!c.revelado) return;
    c.bitacora = c.bitacora || [];
    c.bitacora.unshift({ t: new Date().toISOString(), texto: texto });
  }

  function oculto(c) { return c.sellado && !c.revelado; }

  /* ── Diálogo ─────────────────────────────────────────────────────
     Reemplaza confirm() y alert(): <dialog> nativo (foco atrapado, Escape)
     vestido de la casa. si() corre al aceptar; sin `aceptar`, es un aviso.
     `cuerpo` agrega HTML propio; cualquier botón con otro `value` llega a si(value, dialogo). */
  function pedir(o, si) {
    var d = document.createElement('dialog');
    d.className = 'dlg';
    d.setAttribute('aria-labelledby', 'dlg-t');
    d.innerHTML = '<form method="dialog">' +
      '<p class="dlg__t" id="dlg-t">' + esc(o.titulo) + '</p>' +
      (o.texto ? '<p class="dlg__d">' + esc(o.texto) + '</p>' : '') + (o.cuerpo || '') +
      '<div class="dlg__acc">' +
        // en lo destructivo, el foco va a Cancelar: un Enter distraído no borra
        (o.aceptar ? '<button type="submit" value="no" class="btn"' + (o.peligro ? ' autofocus' : '') + '>Cancelar</button>' : '') +
        (o.extra || []).map(function (x) { return '<button type="submit" value="' + x[0] + '" class="btn">' + esc(x[1]) + '</button>'; }).join('') +
        (o.cerrar ? '<button type="submit" value="no" class="btn" autofocus>' + esc(o.cerrar) + '</button>' :
        '<button type="submit" value="si" class="btn ' + (o.peligro ? 'btn--peligro' : 'btn--rubrica') + '"' + (o.peligro && o.aceptar ? '' : ' autofocus') + '>' + esc(o.aceptar || 'Entendido') + '</button>') +
      '</div></form>';
    document.body.appendChild(d);
    if (lenis) lenis.stop();
    d.addEventListener('click', function (e) { if (e.target === d) d.close('no'); }); // clic fuera
    // Enter en un campo acepta (el primer botón del formulario es «Cancelar»)
    d.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.tagName === 'INPUT' && o.aceptar) { e.preventDefault(); d.close('si'); } });
    d.addEventListener('close', function () {
      if (lenis) lenis.start();
      var v = d.returnValue;
      d.remove();
      if (si && v && v !== 'no') si(v, d);
    });
    d.showModal();
  }

  /* Ventana de detalle de una hipótesis: crece desde donde se tocó. */
  var REDUCIR = window.matchMedia('(prefers-reduced-motion: reduce)');

  function modalHip(c, i, ev) {
    if (oculto(c)) return;
    var r = Bayes.calcular(c), h = c.hipotesis[i], x = r.post[i];
    var imp = c.evidencia.map(function (e, k) { return { e: e, k: k, d: Bayes.impactoEn(r, k, i) }; });
    var pro = imp.filter(function (o) { return o.d > 0.0005; }).sort(function (a, b) { return b.d - a.d; }).slice(0, 5);
    var con = imp.filter(function (o) { return o.d < -0.0005; }).sort(function (a, b) { return a.d - b.d; }).slice(0, 3);
    var max = Math.max.apply(null, pro.concat(con).map(function (o) { return Math.abs(o.d); }).concat([1e-9]));
    var lista = function (os, sube) {
      return os.length ? '<ul class="mh__lista">' + os.map(function (o) {
        return '<li><span class="mh__e">E' + (o.k + 1) + '</span><span class="mh__et">' + esc(o.e.titulo || 'Sin título') + '</span>' +
          '<span class="imp__pista"><span class="imp__barra ' + (sube ? 'sube' : 'baja') + '" style="width:' + (Math.abs(o.d) / max * 100) + '%"></span></span>' +
          '<span class="imp__v">' + (sube ? '+' : '−') + (Math.abs(o.d) * 100).toLocaleString('es', { maximumFractionDigits: 1 }) + ' pp</span></li>';
      }).join('') + '</ul>' : '<p class="vacio">Ninguno.</p>';
    };
    var banda = x.hi - x.lo > 0.005 ? '<p class="mh__banda">Banda de incertidumbre: ' + pct(x.lo) + ' – ' + pct(x.hi) + '</p>' : '';

    ventana(h.color, ev,
      '<p class="mh__eti"><i></i>Hipótesis</p>' +
      '<h2 class="mh__t" id="mh-t">' + esc(h.nombre) + '</h2>' +
      (h.desc ? '<p class="mh__desc">' + esc(h.desc) + '</p>' : '') +
      '<div class="mh__cifra"><span class="mh__p">' + pctGrande(x.p) + '</span><span class="mh__nivel">' + esc(x.nivel.nombre) + '<small>prior ' + pct(r.priors[i]) + ' → posterior ' + pct(x.p) + '</small></span></div>' +
      '<div class="mh__pista"><span style="width:' + (x.p * 100) + '%"></span></div>' + banda +
      '<h3 class="res__t">Lo que más la favorece</h3>' + lista(pro, true) +
      (con.length ? '<h3 class="res__t">Lo que más la perjudica</h3>' + lista(con, false) : '') +
      '<p class="res__nota">Cuánto cambiaría su probabilidad si se quitara cada dato.</p>');
  }

  /* Ventana de detalle (hipótesis o dato): crece desde donde se tocó. */
  function ventana(color, ev, html) {
    var d = document.createElement('dialog');
    d.className = 'dlg mh';
    d.style.setProperty('--c', color);
    d.setAttribute('aria-labelledby', 'mh-t');
    d.innerHTML = '<button type="button" class="mh__cerrar ico" aria-label="Cerrar">' + icono('cruz') + '</button>' + html;
    document.body.appendChild(d);
    if (lenis) lenis.stop();
    d.showModal();

    if (!REDUCIR.matches) {
      var rc = d.getBoundingClientRect();
      d.style.transformOrigin = ev && ev.clientX ? (ev.clientX - rc.left) + 'px ' + (ev.clientY - rc.top) + 'px' : 'center';
      d.animate([{ transform: 'scale(.25)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 360, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' });
    }
    var cerrar = function () {
      if (d.dataset.cerrando) return;
      d.dataset.cerrando = '1';
      if (REDUCIR.matches) return d.close();
      d.animate([{ transform: 'none', opacity: 1 }, { transform: 'scale(.9)', opacity: 0 }], { duration: 180, easing: 'ease-in' }).onfinish = function () { d.close(); };
    };
    d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('.mh__cerrar')) cerrar(); });
    d.addEventListener('cancel', function (e) { e.preventDefault(); cerrar(); });
    d.addEventListener('close', function () { if (lenis) lenis.start(); d.remove(); });
    d.setAttribute('data-lenis-prevent', '');
    d.cerrar = cerrar;
    ajustarAlTeclado(d);
    return d;
  }

  /* Con el teclado del celular abierto, lo visible es sólo el viewport visual:
     la ventana se ancla ahí (arriba, con margen) y no pasa de su alto, en vez de
     quedar centrada en la pantalla entera, tapada o empujada fuera. En Android,
     interactive-widget=resizes-content ya achica el contenido y esto no actúa. */
  function ajustarAlTeclado(d) {
    var vv = window.visualViewport; if (!vv) return;
    var f = function () {
      if (!d.isConnected) { vv.removeEventListener('resize', f); vv.removeEventListener('scroll', f); return; }
      var tapado = window.innerHeight - vv.height > 100;
      d.classList.toggle('con-teclado', tapado);
      if (!tapado) { d.style.top = d.style.maxHeight = ''; return; }
      d.style.top = Math.round(vv.offsetTop + 8) + 'px';
      d.style.maxHeight = Math.round(vv.height - 16) + 'px';
    };
    vv.addEventListener('resize', f); vv.addEventListener('scroll', f);
    f();
  }

  /* Ventana de un dato (desde el diagrama): qué es, cómo se pesó, su lugar en
     la estructura y, si no está sellado, cuánto mueve el resultado. */
  function modalDato(c, id, ev) {
    var e = dato(c, id); if (!e) return;
    var k = c.evidencia.indexOf(e), sell = oculto(c), r = Bayes.calcular(c), it = r.items[k];
    var raiz = raizDe(c, e), hs = hijosDe(c, e), H = c.hipotesis;
    var enlace = function (x) { return '<button type="button" class="ev__enlace" data-accion="verDato" data-id="' + x.id + '">' + etiqueta(c, x) + ' · ' + esc(x.titulo || 'Sin título') + '</button>'; };
    var color = !sell && it.favorece >= 0 ? H[it.favorece].color : '#B4553E';
    var cambio = '';
    if (!sell) {
      // sin este dato y lo que cuelga de él: los subordinados no se sostienen sin su raíz
      var fuera = [e].concat(descendientes(c, e));
      var sin = Bayes.calcular({ hipotesis: H, lecturas: c.lecturas, desacuerdo: c.desacuerdo, evidencia: c.evidencia.filter(function (x) { return fuera.indexOf(x) < 0; }) });
      var L = r.lider;
      cambio = '<p class="mh__banda">Sin este dato' + (fuera.length > 1 ? ' y los ' + (fuera.length - 1) + ' que dependen de él' : '') + ', «' + esc(H[L].nombre) + '» pasaría de ' + pct(r.post[L].p) + ' a ' + pct(sin.post[L].p) + '.</p>';
    }
    var ns = (e.notas || []).slice().sort(function (a, b) { return a.t < b.t ? 1 : -1; });
    ventana(color, ev,
      '<p class="mh__eti"><i></i>Dato ' + etiqueta(c, e) + '</p>' +
      '<h2 class="mh__t" id="mh-t">' + esc(e.titulo || 'Sin título') + '</h2>' +
      ((e.desc || '').trim() ? '<p class="mh__desc mh__nota">' + esc(e.desc.trim()) + '</p>' : '') +
      '<h3 class="res__t">Cómo se pesó' + (raiz ? ' <small>(sabiendo ya ' + etiqueta(c, raiz) + ')</small>' : '') + '</h3>' +
      '<ul class="mh__pesos">' + H.map(function (h) {
        var xa = Bayes.auxDe(e, h);
        return '<li style="--c:' + h.color + '"><i></i>' + esc(h.nombre) + ' <b>' + esc(nivelTxt(e.lik && e.lik[h.id], 'expectativa')) + '</b>' +
          (xa ? ' sin «' + esc(xa.a.nombre || 'auxiliar') + '», <b>' + esc(nivelTxt(xa.lik, 'expectativa')) + '</b> con ella (P(A | H) ' + pct(Bayes.valor(xa.a.prior, 'credencia').p) + ')' : '') + '</li>';
      }).join('') + '</ul>' +
      '<p class="mh__meta">' + [raiz ? '' : depTxt(e) || 'Independiente', certTxt(e) ? 'certeza: ' + certTxt(e).toLowerCase() : 'cierto'].filter(Boolean).join(' · ') + '</p>' +
      (sell ? '<p class="mh__meta"><span class="oculto">fuerza sellada</span></p>' : '<p class="mh__fz">' + fuerzaHtml(c, it) + '</p>' + cambio) +
      (raiz || hs.length ? '<h3 class="res__t">En la estructura</h3>' +
        (raiz ? '<p class="mh__estr">Depende de ' + enlace(raiz) + '</p>' : '') +
        (hs.length ? '<p class="mh__estr">Dependen de él: ' + hs.map(enlace).join(', ') + '</p>' : '') : '') +
      '<h3 class="res__t">Notas' + (ns.length ? ' <small>' + ns.length + '</small>' : '') + '</h3>' +
      (ns.length ? '<div class="mh__notas">' + ns.slice(0, 3).map(function (n) { return '<div class="mh__n"><time>' + fechaNota(n.t) + '</time><div class="nota__cuerpo">' + cuerpoNota(n) + '</div>' + refHtml(n.ref) + '</div>'; }).join('') +
        (ns.length > 3 ? '<p class="res__nota">y ' + (ns.length - 3) + ' más, en la ficha.</p>' : '') + '</div>' : '<p class="mh__desc"><i>Todavía sin notas.</i></p>') +
      '<div class="mh__acc"><button type="button" class="btn" data-accion="selFicha" data-id="' + e.id + '">Editar en la ficha</button></div>');
  }

  /* ── Diagrama de la evidencia ───────────────────────────────────────
     La red: las hipótesis arriba (de ellas depende todo dato), debajo cada
     árbol de raíz y subordinados, y aparte los datos sin dependencias. Se
     arrastra para moverse, rueda o pellizco para acercar; tocar abre el nodo. */
  var NW = 200, NH = 50, GX = 18, GY = 46;
  function red(c) {
    if (!c.evidencia.length) return '<div class="vacio md__vacio">Todavía no hay datos.</div>';
    return '<div class="red" data-red data-lenis-prevent>' +
      '<svg class="red__svg" role="group" aria-label="Diagrama de la evidencia"><defs><marker id="red-flecha" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8z" fill="currentColor"/></marker></defs>' +
      '<g data-lienzo>' + lienzoRed(c) + '</g></svg>' +
      '<div class="red__ctl"><button type="button" class="ico" data-accion="redZoom" data-z="1.25" aria-label="Acercar">+</button>' +
        '<button type="button" class="ico" data-accion="redZoom" data-z="0.8" aria-label="Alejar">−</button>' +
        '<button type="button" class="ico" data-accion="redZoom" data-z="0" aria-label="Encuadrar" title="Encuadrar">⤢</button></div>' +
      '</div><p class="res__nota">Arrastrá para moverte; rueda o pellizco para acercar. Tocá un nodo para ver el dato. Las flechas van de la raíz a lo que gobierna. ' + queEs('primacia') + '</p>';
  }

  function lienzoRed(c) {
    var sell = oculto(c), r = Bayes.calcular(c), H = c.hipotesis;
    var ancho = Math.max(2 * NW + GX, Math.min(1500, document.documentElement.clientWidth - 40));
    var pos = {}, y = 0, svg = '';
    // hipótesis
    // nombre y porcentaje en dos renglones, siempre dentro; si no entran en una fila, en varias
    var HA = sell ? 40 : 50, cols = Math.max(1, Math.min(H.length, Math.floor((ancho + GX) / (160 + GX))));
    var hw = Math.min(240, (ancho - GX * (cols - 1)) / cols), filasH = Math.ceil(H.length / cols);
    H.forEach(function (h, i) {
      var enFila = Math.min(cols, H.length - Math.floor(i / cols) * cols), col = i % cols;
      var hx = (ancho - (hw * enFila + GX * (enFila - 1))) / 2 + col * (hw + GX), hy = Math.floor(i / cols) * (HA + 10);
      svg += '<g class="red__h" transform="translate(' + hx + ' ' + hy + ')" data-accion="' + (sell ? '' : 'verHip') + '" data-i="' + i + '" role="button" tabindex="0">' +
        '<rect width="' + hw + '" height="' + HA + '" rx="' + (HA / 2) + '" style="--c:' + h.color + '"/>' +
        '<circle cx="22" cy="' + HA / 2 + '" r="6" fill="' + h.color + '"/>' +
        '<text x="38" y="' + (sell ? 25 : 22) + '">' + esc(recorte(h.nombre, Math.floor((hw - 52) / 7.6))) + '</text>' +
        (sell ? '' : '<text class="red__hp" x="38" y="39">' + pct(r.post[i].p) + '</text>') +
        '<title>' + esc(h.nombre) + (sell ? '' : ': ' + pct(r.post[i].p)) + '</title></g>';
    });
    y = filasH * (HA + 10) + 8;
    svg += '<text class="red__sub" x="' + ancho / 2 + '" y="' + (y + 12) + '" text-anchor="middle">cada dato se pesa bajo cada hipótesis: H → E</text>';
    y += 40;
    // árboles
    var raices = c.evidencia.filter(function (e) { return !raizDe(c, e) && hijosDe(c, e).length; });
    var anchoArbol = function (e) { var hs = hijosDe(c, e); return hs.length ? Math.max(NW, hs.reduce(function (s, h) { return s + anchoArbol(h); }, 0) + GX * (hs.length - 1)) : NW; };
    var alto = function (e) { var hs = hijosDe(c, e); return NH + (hs.length ? GY + Math.max.apply(null, hs.map(alto)) : 0); };
    var ubicar = function (e, x, yy) {
      var w = anchoArbol(e); pos[e.id] = { x: x + w / 2 - NW / 2, y: yy };
      var cx = x; hijosDe(c, e).forEach(function (h) { ubicar(h, cx, yy + NH + GY); cx += anchoArbol(h) + GX; });
    };
    var x = 0, filaAlto = 0;
    raices.forEach(function (e) {
      var w = anchoArbol(e);
      if (x > 0 && x + w > ancho) { y += filaAlto + GY; x = 0; filaAlto = 0; }
      ubicar(e, x, y); x += w + GX * 2; filaAlto = Math.max(filaAlto, alto(e));
    });
    if (raices.length) y += filaAlto + GY;
    // sueltos
    var sueltos = c.evidencia.filter(function (e) { return !pos[e.id]; });
    if (sueltos.length) {
      svg += '<text class="red__sub red__sub--izq" x="0" y="' + (y + 4) + '">' + (raices.length ? 'Sin dependencias declaradas' : 'Ningún dato declara su raíz: todos cuelgan sólo de las hipótesis') + '</text>';
      y += 18;
      var cols = Math.max(1, Math.floor((ancho + GX) / (NW + GX)));
      sueltos.forEach(function (e, i) { pos[e.id] = { x: (i % cols) * (NW + GX), y: y + Math.floor(i / cols) * (NH + GX) }; });
    }
    // aristas y nodos
    var aristas = '', nodos = '';
    c.evidencia.forEach(function (e, k) {
      var p = pos[e.id], rz = raizDe(c, e), it = r.items[k];
      if (rz && pos[rz.id]) {
        var a = pos[rz.id], x1 = a.x + NW / 2, y1 = a.y + NH, x2 = p.x + NW / 2, y2 = p.y - 2;
        aristas += '<path class="red__arista" d="M' + x1 + ' ' + y1 + ' C' + x1 + ' ' + (y1 + GY / 2) + ' ' + x2 + ' ' + (y2 - GY / 2) + ' ' + x2 + ' ' + y2 + '" marker-end="url(#red-flecha)"/>';
      }
      var col = !sell && it.favorece >= 0 ? c.hipotesis[it.favorece].color : null;
      var tinte = col ? Math.min(0.55, 0.12 + Math.log10(it.factor) * 0.22).toFixed(2) : 0;
      nodos += '<g class="red__n" transform="translate(' + p.x + ' ' + p.y + ')" data-accion="verDato" data-id="' + e.id + '" role="button" tabindex="0" aria-label="' + esc(etiqueta(c, e) + ': ' + (e.titulo || 'Sin título')) + '">' +
        '<rect width="' + NW + '" height="' + NH + '" rx="4"' + (col ? ' style="--c:' + col + ';--a:' + tinte + '" class="tinto"' : '') + '/>' +
        '<text class="red__e" x="10" y="20">' + etiqueta(c, e) + '</text>' +
        (!sell && it.favorece >= 0 ? '<text class="red__f" x="' + (NW - 10) + '" y="20" text-anchor="end">' + esc(factorTxt(it.factor)) + '</text>' : '') +
        '<text class="red__t" x="10" y="38">' + esc(recorte(e.titulo || 'Sin título', 27)) + '</text>' +
        (!conNotas(e) ? '<circle class="red__sinnota" cx="' + (NW - 8) + '" cy="' + (NH - 8) + '" r="2.5"><title>sin nota</title></circle>' : '') +
        '<title>' + esc(e.titulo || 'Sin título') + '</title></g>';
    });
    return aristas + nodos + svg;
  }
  function recorte(t, n) { t = String(t); return t.length > n ? t.slice(0, Math.max(1, n - 1)) + '…' : t; }

  /* Mover y acercar: arrastre (un dedo o el mouse), rueda, pellizco (dos dedos).
     Un arrastre no cuenta como toque: no abre el nodo de abajo. */
  function activarRed(c) {
    var svg = $('[data-red] svg'); if (!svg) return;
    var g = $('[data-lienzo]', svg);
    var t = ui.redT && ui.redT.caso === c.id ? ui.redT : encuadre(svg, g, c);
    var aplicar = function () { g.setAttribute('transform', 'translate(' + t.x + ' ' + t.y + ') scale(' + t.k + ')'); ui.redT = t; };
    var zoom = function (f, px, py) {
      var k = Math.min(3, Math.max(0.2, t.k * f)); f = k / t.k;
      t.x = px - (px - t.x) * f; t.y = py - (py - t.y) * f; t.k = k; aplicar();
    };
    aplicar();
    svg._zoom = function (f) {
      if (!f) { t = encuadre(svg, g, c); aplicar(); return; }
      zoom(f, svg.clientWidth / 2, svg.clientHeight / 2);
    };
    var punteros = {}, movido = 0, previo = null;
    var local = function (e) { var b = svg.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
    svg.addEventListener('pointerdown', function (e) { punteros[e.pointerId] = local(e); movido = 0; previo = null; });
    svg.addEventListener('pointermove', function (e) {
      if (!punteros[e.pointerId]) return;
      var p = local(e), ids = Object.keys(punteros);
      if (ids.length === 1) {
        var q = punteros[e.pointerId], dx = p.x - q.x, dy = p.y - q.y;
        movido += Math.abs(dx) + Math.abs(dy);
        if (movido > 6) { if (!svg.hasPointerCapture(e.pointerId)) svg.setPointerCapture(e.pointerId); t.x += dx; t.y += dy; aplicar(); }
      } else if (ids.length === 2) {
        punteros[e.pointerId] = p;
        var a = punteros[ids[0]], b = punteros[ids[1]], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (previo) zoom(d / previo, (a.x + b.x) / 2, (a.y + b.y) / 2);
        previo = d; movido = 99;
      }
      punteros[e.pointerId] = p;
    });
    // el clic que sigue a un arrastre se descarta; después, la marca se borra
    // (si no, un Enter sobre un nodo, más tarde, también se descartaría)
    var soltar = function (e) { delete punteros[e.pointerId]; previo = null; setTimeout(function () { movido = 0; }, 0); };
    svg.addEventListener('pointerup', soltar);
    svg.addEventListener('pointercancel', soltar);
    svg.addEventListener('click', function (e) { if (movido > 6) { e.stopPropagation(); e.preventDefault(); } }, true);
    svg.addEventListener('wheel', function (e) { e.preventDefault(); var p = local(e); zoom(Math.exp(-e.deltaY * 0.0015), p.x, p.y); }, { passive: false });
  }
  function encuadre(svg, g, c) {
    g.removeAttribute('transform');
    var bb = g.getBBox(), w = svg.clientWidth, h = svg.clientHeight;
    var k = Math.min(1, (w - 24) / (bb.width || 1), (h - 24) / (bb.height || 1));
    k = Math.max(k, Math.min(1, (w - 24) / (bb.width || 1))); // en lo ancho entra entero; lo alto se recorre
    return { caso: c.id, k: k, x: (w - bb.width * k) / 2 - bb.x * k, y: 12 - bb.y * k };
  }

  /* ── Formato ────────────────────────────────────────────────────── */

  function pct(p) { return pctBase(p); }
  function pctBase(p) {
    if (p < 0.001) return '< 0,1 %';
    if (p > 0.999) return '> 99,9 %';
    return (p * 100).toLocaleString('es', { maximumFractionDigits: p < 0.1 || p > 0.9 ? 1 : 0 }) + ' %';
  }
  function pctGrande(p) { return esc(pct(p)).replace(/\s?%$/, '<small>%</small>'); }
  function num(x) { return (+x).toLocaleString('es', { maximumFractionDigits: 3 }); }
  function factorTxt(f) {
    if (f >= 1000) return '× ' + Math.round(f).toLocaleString('es');
    return '× ' + f.toLocaleString('es', { maximumFractionDigits: f < 10 ? 1 : 0 });
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }
  function fecha(iso) {
    return new Date(iso).toLocaleString('es', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  }
  /* Un rango propio, {n, hasta}: sus dos extremos, de menor a mayor; si no lo es, null. */
  function rangoDe(entrada, escala) {
    var a = entrada && ESCALAS.nivel(escala, entrada.n), b = entrada && entrada.hasta && ESCALAS.nivel(escala, entrada.hasta);
    return a && b && a.k !== b.k && !a.inescrutable && !b.inescrutable ? (a.p < b.p ? [a, b] : [b, a]) : null;
  }
  function nivelTxt(entrada, escala) {
    if (entrada && entrada.v != null && entrada.v !== '') return num(entrada.v);
    var rg = rangoDe(entrada, escala);
    if (rg) return rg[0].nombre + ' a ' + rg[1].nombre.toLowerCase();
    var n = ESCALAS.nivel(escala, entrada && entrada.n);
    return n ? n.nombre : (escala === 'credencia' ? 'Equilibrio' : 'Indiferente');
  }

  /* Paleta para hipótesis: tonos apagados que leen bien sobre carbón y
     conviven con la rúbrica. Sin el selector nativo. */
  var PALETA = ['#B4553E', '#D08268', '#C9A961', '#B89A6E', '#8FAE86', '#6E9B7C', '#5FA8A0', '#7E9CC8', '#9A8FC8', '#A37BB8', '#C47E9B', '#9AA3AD'];

  /* Íconos de trazo, 24×24, en el color del texto. */
  var ICONOS = {
    libro: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M8 7h7"/>',
    mas: '<path d="M12 5v14M5 12h14"/>',
    copiar: '<rect x="8" y="8" width="12" height="12" rx="1.5"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/>',
    bajar: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    subir: '<path d="M12 20V9M7 14l5-5 5 5M5 4h14"/>',
    papelera: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>',
    cruz: '<path d="M6 6l12 12M18 6L6 18"/>',
    reiniciar: '<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4 4.5V9h4.5"/>',
    deshacer: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
    rehacer: '<path d="M15 14l5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>',
    enlace: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    reloj: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l2.5 2"/>',
    imprimir: '<path d="M7 9V4h10v5"/><rect x="4" y="9" width="16" height="7" rx="1.5"/><path d="M7 14h10v6H7z"/>',
    documento: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
    abrir: '<path d="M14 4h6v6"/><path d="M20 4l-7.5 7.5"/><path d="M18 14v4.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10"/>',
    nota: '<path d="M6 3.5h8.5L18 7v13.5H6z"/><path d="M14.5 3.5V7H18M9 11h6M9 14.5h6M9 18h3.5"/>',
    lapiz: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
    compartir: '<path d="M12 15V4M8 8l4-4 4 4"/><path d="M8 11H6.5A1.5 1.5 0 0 0 5 12.5v6A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5v-6a1.5 1.5 0 0 0-1.5-1.5H16"/>',
    mas3: '<circle cx="5.5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="18.5" cy="12" r="1"/>'
  };
  function icono(n) {
    return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' + ICONOS[n] + '</svg>';
  }
  /* Enlace a la entrada de la enciclopedia que explica algo. */
  /* Siempre el mismo signo: un «?» en un círculo. El nombre de la entrada va
     en el título y en la etiqueta accesible. */
  function queEs(id) {
    var t = ''; ENCICLOPEDIA.forEach(function (s) { s.entradas.forEach(function (e) { if (e.id === id) t = e.titulo; }); });
    return '<a class="quees" href="#enciclopedia/' + id + '" title="En la enciclopedia: ' + esc(t) + '" aria-label="Qué es: ' + esc(t) + ' (enciclopedia)">?</a>';
  }

  function boton(accion, ic, titulo, cls) {
    return '<button type="button" class="ico ' + (cls || '') + '" data-accion="' + accion + '" title="' + titulo + '" aria-label="' + titulo + '">' + icono(ic) + '</button>';
  }
  function itemMenu(accion, ic, texto, cls) {
    return '<button type="button" role="menuitem" class="' + (cls || '') + '" data-accion="' + accion + '">' + icono(ic) + texto + '</button>';
  }

  /* ── Componentes ────────────────────────────────────────────────── */

  /* Selector de nivel: una fila de fichas, cada una con su barrita de altura
     proporcional al valor. `ref` identifica qué se está fijando. */
  function selector(escala, entrada, ref, color, grande) {
    var niveles = ESCALAS[escala];
    var sinCargar = !entrada && ref.indexOf('lec:') === 0; // lectura ajena sin este peso: cuenta la propia
    var actual = sinCargar || (entrada && entrada.v != null && entrada.v !== '') ? null : (entrada && entrada.n) || (escala === 'credencia' ? 'c5' : 'e4');
    var tab = actual || (escala === 'credencia' ? 'c5' : 'e4'); // con número, se entra por el nivel neutral
    var rg = rangoDe(entrada, escala);
    var fichas = niveles.map(function (n) {
      var on = n.k === actual, ext = rg && n.k === entrada.hasta, en = rg && !n.inescrutable && n.p > rg[0].p && n.p < rg[1].p;
      var alto = n.inescrutable ? 100 : Math.max(6, Math.round(Math.sqrt(n.p) * 100));
      return '<button type="button" class="ficha' + (on || ext ? ' on' : '') + (en ? ' en-rango' : '') + (n.inescrutable ? ' ficha--x' : '') +
        '" data-nivel="' + n.k + '" role="radio" aria-checked="' + on + '" tabindex="' + (n.k === tab ? 0 : -1) + '" title="' + esc(n.nombre + ': ' + n.sentido) + '">' +
        '<span class="ficha__barra" style="height:' + alto + '%"></span>' +
        '<span class="ficha__nombre">' + esc(n.nombre) + '</span></button>';
    }).join('');
    var v = entrada && entrada.v != null && entrada.v !== '' ? entrada.v : '';
    var modo = ui.rango === ref;
    return '<div class="sel' + (grande ? ' sel--grande' : '') + (v !== '' ? ' sel--num' : '') + (modo ? ' sel--rango' : '') + '" data-ref="' + ref + '" data-escala="' + escala + '" data-en="' + esc(JSON.stringify(entrada || null)) + '" style="--c:' + color + '">' +
      '<div class="sel__fichas" role="radiogroup" aria-label="' + (escala === 'credencia' ? 'Probabilidad' : 'Expectativa') + ' (flechas para cambiar)">' + fichas + '</div>' +
      '<div class="sel__eje" aria-hidden="true"><span>' + (escala === 'credencia' ? 'improbable' : 'lo excluye') + '</span><span>' +
        (escala === 'credencia' ? 'cierta' : 'lo implica') + '</span>' + (escala === 'expectativa' ? '<span class="sel__eje-x">?</span>' : '') + '</div>' +
      '<div class="sel__num">' + (ref === 'intu' ? '' : '<button type="button" class="sel__rango" data-accion="rango" aria-pressed="' + (modo || !!rg) + '" title="Un rango propio: entre un nivel y otro">' + botonRango(rg, modo) + '</button>') +
        '<label><span>o número</span><input type="number" min="0" max="1" step="0.001" inputmode="decimal" placeholder="0–1" value="' + esc(v) + '" data-num></label></div>' +
      '<p class="sel__leyenda" data-leyenda>' + (sinCargar ? '<b>Sin cargar</b>: para esta lectura cuenta la tuya.' : leyenda(escala, entrada, grande, modo)) + '</p>' +
      '</div>';
  }

  function botonRango(rg, modo) { return modo ? 'Cancelar' : rg ? 'Quitar rango' : 'Rango'; }

  function leyenda(escala, entrada, completa, modo) {
    var esNum = entrada && entrada.v != null && entrada.v !== '';
    if (modo) return '<b>Rango propio.</b> ' + (esNum || !entrada || !entrada.n ? 'Tocá un extremo y después el otro.' : 'Tocá el otro extremo: el cálculo usa el centro y la banda del resultado va de punta a punta.');
    if (esNum) return '<b>' + num(entrada.v) + '</b>: valor numérico directo.';
    var rg = rangoDe(entrada, escala);
    if (rg) return '<b>Entre ' + esc(rg[0].nombre.toLowerCase()) + ' y ' + esc(rg[1].nombre.toLowerCase()) + '</b> <span class="sel__franja">' + pct(rg[0].p) + ' – ' + pct(rg[1].p) + ', cálculo ' + pct((rg[0].p + rg[1].p) / 2) + '</span>. ' +
      'Rango propio: no lo podés precisar más, y la banda del resultado muestra lo que eso cuesta.';
    var n = ESCALAS.nivel(escala, entrada && entrada.n) || ESCALAS.nivel(escala, escala === 'credencia' ? 'c5' : 'e4');
    var franja = n.inescrutable ? 'entre ' + pct(n.lo) + ' y ' + pct(n.hi) : '≈ ' + pct(n.p);
    return '<b>' + esc(n.nombre) + '</b> <span class="sel__franja">' + franja + '</span>. ' + esc(n.sentido) +
      (completa ? ' <span class="sel__implica">' + esc(n.implica) + '</span>' : '');
  }

  function barraApilada(dist, hips, cls) {
    return '<div class="apilada ' + (cls || '') + '">' + dist.map(function (p, i) {
      return '<span style="flex-grow:' + Math.max(p, 0.0001) + ';--c:' + hips[i].color + '" title="' + esc(hips[i].nombre) + ': ' + pct(p) + '">' +
        (p > 0.08 ? '<em>' + pct(p) + '</em>' : '') + '</span>';
    }).join('') + '</div>';
  }

  /* Trayectoria: área apilada de los posteriors, dato a dato. */
  function trayectoria(tray, hips, alto, evs) {
    var W = 1000, H = alto || 150, n = tray.length;
    if (n < 2) return '<p class="vacio">La trayectoria aparece con el primer dato.</p>';
    var x = function (k) { return (k / (n - 1)) * W; };
    var acum = tray.map(function () { return 0; });
    var capas = hips.map(function (h, i) {
      var arriba = tray.map(function (d, k) { return acum[k] + d[i]; });
      var pts = arriba.map(function (v, k) { return x(k).toFixed(1) + ',' + (H - v * H).toFixed(1); });
      var base = acum.map(function (v, k) { return x(k).toFixed(1) + ',' + (H - v * H).toFixed(1); }).reverse();
      acum = arriba;
      return '<path d="M' + pts.concat(base).join(' L') + 'Z" fill="' + h.color + '" fill-opacity=".78" stroke="' + h.color + '" stroke-width=".6"><title>' + esc(h.nombre) + '</title></path>';
    }).join('');
    var marcas = '';
    for (var k = 0; k < n; k++) {
      if (n <= 40 || k % Math.ceil(n / 20) === 0 || k === n - 1)
        marcas += '<line x1="' + x(k) + '" x2="' + x(k) + '" y1="0" y2="' + H + '" class="tray__linea"/>';
    }
    return '<svg class="tray" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" role="img" aria-label="Trayectoria de los posteriors">' + capas + marcas +
      '<line x1="0" x2="' + W + '" y1="' + H / 2 + '" y2="' + H / 2 + '" class="tray__medio"/></svg>' +
      '<div class="tray__ejes">' + (n <= 25 ? tray.map(function (_, k) {
        return '<span' + (k && evs && evs[k - 1] ? ' title="' + esc(evs[k - 1].titulo) + '"' : '') + '>' + (k ? 'E' + k : 'prior') + '</span>';
      }).join('') : '<span>prior</span><span>E' + (n - 1) + '</span>') + '</div>';
  }

  /* ── Resultados ─────────────────────────────────────────────────── */

  /* La barra principal: la distribución entera, grande, con el porcentaje y el
     nombre dentro de cada tramo cuando cabe. */
  function barraHero(dist, hips) {
    return '<div class="hero__barra">' + dist.map(function (p, i) {
      return '<span style="flex-grow:' + Math.max(p, 0.0001) + ';--c:' + hips[i].color + '" title="' + esc(hips[i].nombre) + ': ' + pct(p) + '"></span>';
    }).join('') + '</div>';
  }

  /* La barra principal: la distribución entera, alta, con todo lo que hace
     falta leer dentro de cada tramo (porcentaje, nombre, nivel). Lo que no
     cabe va a la leyenda de abajo, y sólo eso. */
  function barraGrande(post, hips) {
    return '<div class="dist-g">' + post.map(function (x, i) {
      var p = x.p, h = hips[i];
      return '<span role="button" tabindex="0" data-accion="verHip" data-i="' + i + '" class="dist-g__t' + (p < 0.12 ? ' estrecho' : '') + '" style="flex-grow:' + Math.max(p, 0.0001) + ';--c:' + h.color + '" title="' + esc(h.nombre) + ': ' + pct(p) + ' · ' + esc(x.nivel.nombre) + '">' +
        (p >= 0.05 ? '<b data-contar="' + p + '">' + pctGrande(p) + '</b>' : '') +
        (p >= 0.12 ? '<span class="dist-g__n">' + esc(h.nombre) + '</span>' : '') +
        (p >= 0.2 ? '<i>' + esc(x.nivel.nombre) + '</i>' : '') + '</span>';
    }).join('') +
    '<span class="dist-g__guias" aria-hidden="true"><i style="left:25%"></i><i style="left:50%"></i><i style="left:75%"></i></span></div>';
  }

  var PESTANAS_RES = [['tray', 'Trayectoria'], ['sens', 'Sensibilidad'], ['imp', 'Influencia'], ['lec', 'Lecturas'], ['bit', 'Bitácora']];

  function resultados(c, r) {
    var H = c.hipotesis;
    var orden = r.post.map(function (x, i) { return i; }).sort(function (a, b) { return r.post[b].p - r.post[a].p; });
    var a = orden[0], b = orden[1];
    var uni = Bayes.calcular(c, { uniforme: true });
    var dPrior = Math.abs(r.post[a].p - uni.post[a].p);

    // Leyenda: sólo lo que la barra no muestra (tramos angostos, bandas)
    var leyenda = orden.filter(function (i) { return r.post[i].p < 0.2 || r.post[i].hi - r.post[i].lo > 0.005; }).map(function (i) {
      var x = r.post[i], h = H[i], conBanda = x.hi - x.lo > 0.005;
      var enBarra = x.p >= 0.2; // ya se lee dentro de su tramo: sólo falta la banda
      return '<span class="ley" role="button" tabindex="0" data-accion="verHip" data-i="' + i + '" style="--c:' + h.color + '">' +
        '<i></i><span class="ley__n">' + esc(h.nombre) + '</span>' +
        '<b class="ley__v">' + (enBarra ? '' : pct(x.p)) + '</b>' +
        '<em class="ley__nv">' + (enBarra ? '' : esc(x.nivel.nombre)) + (conBanda ? '<span class="ley__banda">banda ' + pct(x.lo) + ' – ' + pct(x.hi) + '</span>' : '') + '</em></span>';
    }).join('');

    var avisos = [];
    if (r.rangos) avisos.push(r.rangos + ' verosimilitud' + (r.rangos > 1 ? 'es con rango propio' : ' con rango propio') + ': ' + (r.rangos > 1 ? 'entran' : 'entra') + ' por su centro; la banda muestra el resto. ' + queEs('imprecision'));
    if (r.inescrutables) avisos.push(r.inescrutables + ' verosimilitud' + (r.inescrutables > 1 ? 'es inescrutables' : ' inescrutable') + ': la banda muestra lo que cuestan (Climenhaga 2025).');
    if (r.desacuerdos) avisos.push(r.desacuerdos + (r.desacuerdos > 1 ? ' pesos' : ' peso') + ' con desacuerdo entre evaluadores: la banda lo muestra en vez de llevarlo a 50 % (VII.6). <button type="button" class="ev__enlace" data-accion="resTab" data-t="lec">Ver las lecturas</button>' + queEs('desacuerdo'));
    var activas = H.filter(function (h) { return Bayes.presuncion(h) > 1; });
    if (activas.length) {
      var sp = Bayes.calcular(c, { presunciones: false }), dPres = Math.abs(r.post[a].p - sp.post[a].p);
      avisos.push('Presunción activa: ' + activas.map(function (h) { return '«' + esc(h.nombre) + '» ×' + Bayes.presuncion(h); }).join(', ') + '. ' +
        (dPres > 0.005 ? 'Sin presunciones, «' + esc(H[a].nombre) + '» quedaría en ' + pct(sp.post[a].p) + '.' : 'No cambia el resultado.') + ' ' + queEs('presuncion'));
    }
    auxEnUso(c).filter(function (x) { return x.a.antes === 'no'; }).forEach(function (x) {
      var i = H.indexOf(x.h), sa = Bayes.calcular(c, { sinAux: x.a.id });
      avisos.push('«' + esc(x.a.nombre || 'Una auxiliar') + '» está marcada como ad hoc (VII.4): sólo la motiva el dato que absorbe, así que su P(A | H) tendría que ser el de antes de ese dato. Sin ella, «' + esc(x.h.nombre) + '» quedaría en ' + pct(sa.post[i].p) + '. ' + queEs('auxiliares'));
    });
    if (dPrior > 0.15) avisos.push('Con priors iguales, «' + esc(H[a].nombre) + '» cambia ' + Math.round(dPrior * 100) + ' puntos: el prior está decidiendo buena parte del resultado.');

    var tabs = PESTANAS_RES.filter(function (t) { return (t[0] !== 'bit' || c.revelado) && (t[0] !== 'lec' || (c.lecturas || []).length); });
    if (!tabs.some(function (t) { return t[0] === ui.resTab; })) ui.resTab = 'tray';

    var panel;
    if (ui.resTab === 'tray') panel = trayectoria(r.tray, H, 190, c.evidencia);
    else if (ui.resTab === 'sens') panel = sensPanel(c, r, uni, a, b, dPrior);
    else if (ui.resTab === 'imp') panel = influencia(c, r, a);
    else if (ui.resTab === 'lec') panel = lecturasPanel(c, r);
    else panel = bitacora(c);

    return '' +
      '<div class="hero__dist">' +
        '<div class="hero__prior"><span>Prior</span>' + barraApilada(r.priors, H, 'apilada--fina') + '</div>' +
        barraGrande(r.post, H) +
        '<div class="hero__eje"><span>0</span><span>25</span><span>50</span><span>75</span><span>100 %</span></div>' +
      '</div>' +
      (leyenda ? '<div class="leyendas">' + leyenda + '</div>' : '') +
      (b != null ? razon(c, r, a, b) : '') +
      (avisos.length ? '<div class="avisos">' + avisos.map(function (t) { return '<p>' + t + '</p>'; }).join('') + '</div>' : '') +
      '<div class="subtabs subtabs--res" role="tablist">' + tabs.map(function (t) {
        return '<button type="button" role="tab" aria-selected="' + (t[0] === ui.resTab) + '" class="' + (t[0] === ui.resTab ? 'on' : '') + '" data-accion="resTab" data-t="' + t[0] + '">' + t[1] +
          (t[0] === 'bit' && (c.bitacora || []).length ? ' <small>' + c.bitacora.length + '</small>' : '') + '</button>';
      }).join('') + '</div>' +
      tabPag(tabs) +
      '<div class="hero__panel">' + panel + '</div>';
  }

  /* Un escalón arriba o abajo en la escala de expectativa (sin «Inescrutable»).
     Un número directo se lee como el nivel más cercano. */
  function escalon(entrada, dir) {
    var niv = ESCALAS.expectativa.filter(function (n) { return !n.inescrutable; }), k;
    if (entrada && entrada.v != null && entrada.v !== '') {
      var v = +entrada.v;
      k = niv.reduce(function (m, n, i) { return Math.abs(n.p - v) < Math.abs(niv[m].p - v) ? i : m; }, 0);
    } else {
      k = niv.findIndex(function (n) { return n.k === ((entrada && entrada.n) || 'e4'); });
      if (k < 0) return null;
    }
    var j = k + dir;
    if (j < 0 || j >= niv.length) return null;
    if (!rangoDe(entrada, 'expectativa')) return { n: niv[j].k };
    var m = niv.findIndex(function (n) { return n.k === entrada.hasta; }) + dir; // un rango se corre entero
    return m >= 0 && m < niv.length ? { n: niv[j].k, hasta: niv[m].k } : null;
  }

  /* Sensibilidad por dato: cada peso, movido un escalón arriba y abajo; de cada
     dato queda el movimiento que más cambia a la que va ganando. Sobre una copia
     del caso: nada de esto se guarda ni entra en la historia. */
  function sensDatos(c, r, a) {
    var cc = clonar(c), base = r.post[a].p, out = [];
    cc.evidencia.forEach(function (e, k) {
      var mejor = null;
      cc.hipotesis.forEach(function (h) {
        [1, -1].forEach(function (dir) {
          var orig = e.lik && e.lik[h.id], nuevo = escalon(orig, dir);
          if (!nuevo) return;
          e.lik = e.lik || {}; e.lik[h.id] = nuevo;
          var d = Bayes.calcular(cc).post[a].p - base;
          if (orig === undefined) delete e.lik[h.id]; else e.lik[h.id] = orig;
          if (!mejor || Math.abs(d) > Math.abs(mejor.d)) mejor = { k: k, h: h, de: orig, a: nuevo, d: d };
        });
      });
      if (mejor && Math.abs(mejor.d) > 0.0005) out.push(mejor);
    });
    return out.sort(function (x, y) { return Math.abs(y.d) - Math.abs(x.d); }).slice(0, 6);
  }
  /* La pestaña Sensibilidad: tres bloques con la misma forma (título y «?»,
     lo que se ve, una conclusión en una línea). */
  function bloqueSens(titulo, id, cuerpo, conclusion) {
    return '<section class="sens__b"><header class="sens__cab"><h3 class="res__t">' + titulo + '</h3>' + queEs(id) + '</header>' +
      cuerpo + (conclusion ? '<p class="sens__concl">' + conclusion + '</p>' : '') + '</section>';
  }
  function sensPanel(c, r, uni, a, b, dPrior) {
    var H = c.hipotesis, nA = '«' + esc(H[a].nombre) + '»';
    var fila = function (et, post) { return '<div class="dist"><span class="dist__et">' + et + '</span>' + barraApilada(post, H) + '</div>'; };
    var pts = (dPrior * 100).toLocaleString('es', { maximumFractionDigits: 1 });
    var prior = bloqueSens('El prior', 'priors',
      fila('Tus priors', r.post.map(function (x) { return x.p; })) + fila('Priors iguales', uni.post.map(function (x) { return x.p; })) + presSens(c, H) + auxSens(c, H),
      dPrior <= 0.005 ? 'Las barras coinciden: el resultado lo decide la evidencia.' :
        dPrior > 0.15 ? 'Con priors iguales, ' + nA + ' se mueve ' + pts + ' puntos: buena parte del resultado lo pone el punto de partida.' :
        'Con priors iguales, ' + nA + ' se mueve ' + pts + ' puntos: el prior pesa, pero decide la evidencia.');
    return '<div class="sens">' + prior + (b != null ? quiebre(c, r, a, b) : '') + sensDatosHtml(c, r, a) + '</div>';
  }
  function sensDatosHtml(c, r, a) {
    var sd = sensDatos(c, r, a), H = c.hipotesis;
    if (!sd.length) return '';
    var max = Math.abs(sd[0].d);
    return bloqueSens('Los pesos más sensibles', 'medidas', '<div class="imps imps--sens">' + sd.map(function (o) {
      var e = c.evidencia[o.k], sube = o.d > 0;
      return '<button type="button" class="imp imp--sens" data-accion="selDato" data-id="' + e.id + '"><span class="imp__t"><b>E' + (o.k + 1) + '</b> ' + esc(e.titulo || 'Sin título') +
          '<small>' + esc(o.h.nombre) + ': ' + esc(nivelTxt(o.de, 'expectativa')) + ' → ' + esc(nivelTxt(o.a, 'expectativa')) + '</small></span>' +
        '<span class="imp__pista"><span class="imp__barra ' + (sube ? 'sube' : 'baja') + '" style="width:' + (Math.abs(o.d) / max * 100) + '%"></span></span>' +
        '<span class="imp__v">' + (sube ? '+' : '−') + (Math.abs(o.d) * 100).toLocaleString('es', { maximumFractionDigits: 1 }) + ' pp</span></button>';
    }).join('') + '</div>', 'Cuánto se movería «' + esc(H[a].nombre) + '» si ese peso subiera o bajara un escalón. Son los que más conviene justificar con una nota.');
  }

  /* Punto de quiebre: posterior = prior × factor, así que para que la segunda
     alcance a la primera, sus razones de prior tienen que multiplicarse por la
     razón posterior de ahora; las demás conservan sus proporciones entre sí. */
  function quiebre(c, r, a, b) {
    var H = c.hipotesis, q = r.post[a].p / Math.max(r.post[b].p, 1e-300), wb = r.priors[b];
    var nA = '«' + esc(H[a].nombre) + '»', nB = '«' + esc(H[b].nombre) + '»';
    if (q < 1.02) return bloqueSens('Punto de quiebre', 'priors', '', nA + ' y ' + nB + ' están prácticamente empatadas: cualquier cambio de prior las da vuelta.');
    var nuevo = wb * q / (1 - wb + wb * q);
    var veces = q >= 1e6 ? 'más de un millón de veces' : '×' + (q >= 100 ? Math.round(q).toLocaleString('es') : q.toLocaleString('es', { maximumFractionDigits: q < 10 ? 1 : 0 }));
    return bloqueSens('Punto de quiebre', 'priors',
      '<div class="efecto">' + efectoHtml(wb, nuevo, H[b].color, 'Prior de ' + nB) + '</div>',
      'Para empatar con ' + nA + ', el prior de ' + nB + ' tendría que pasar de ' + pct(wb) + ' a ' + pct(nuevo) + ' (sus razones, ' + veces + '). ' +
      (nuevo > 0.99 ? 'Ningún prior razonable la hace ganar: lo decide la evidencia.' : nuevo < wb * 2 ? 'Alcanza un cambio chico: el resultado es frágil.' : 'Haría falta un prior bastante distinto.'));
  }

  /* Las presunciones declaradas, en la sensibilidad: sin ninguna, y cada una sola. */
  function presSens(c, H) {
    var decl = H.filter(function (h) { return h.pres && ESCALAS.nivel('presuncion', h.pres.n); });
    if (!decl.length) return '';
    var fila = function (et, r) { return '<div class="dist"><span class="dist__et">' + et + '</span>' + barraApilada(r.post.map(function (x) { return x.p; }), H) + '</div>'; };
    var sin = Bayes.calcular(c, { presunciones: false }), uni = Bayes.calcular(c, { uniforme: true });
    var igualQueUni = sin.post.every(function (x, i) { return Math.abs(x.p - uni.post[i].p) < 0.0005; }); // ya está en «Priors iguales»
    return (decl.some(function (h) { return h.pres.on; }) && !igualQueUni ? fila('Sin presunciones', sin) : '') +
      decl.map(function (h) { return fila('Sólo la de ' + esc(h.nombre), Bayes.calcular(c, { presunciones: h.id })); }).join('');
  }

  /* Las lecturas lado a lado: el resultado de cada una sola, el combinado, y
     dónde más discrepan (la razón entre el peso más alto y el más bajo). */
  function lecturasPanel(c, r) {
    var H = c.hipotesis, ls = c.lecturas || [];
    var fila = function (et, post) { return '<div class="dist"><span class="dist__et">' + et + '</span>' + barraApilada(post.map(function (x) { return x.p; }), H) + '</div>'; };
    var disc = c.evidencia.map(function (e, k) {
      var peor = 1;
      H.forEach(function (h) {
        var ps = [Bayes.valor(likDe(c, e, h, null), 'expectativa').p].concat(ls.map(function (l) { var en = likDe(c, e, h, l); return en ? Bayes.valor(en, 'expectativa').p : null; }).filter(function (x) { return x != null; }));
        peor = Math.max(peor, Math.max.apply(null, ps) / Math.min.apply(null, ps));
      });
      return { e: e, k: k, f: peor };
    }).filter(function (o) { return o.f > 1.05; }).sort(function (a, b) { return b.f - a.f; }).slice(0, 6);
    var modo = MODOS.filter(function (m) { return m[0] === (c.desacuerdo || 'banda'); })[0][1];
    return fila('Tu lectura', Bayes.calcular(c, { lectura: '' }).post) +
      ls.map(function (l) { return fila(esc(l.nombre || 'Sin nombre') + (l.escuela ? ' <small>' + esc(l.escuela) + '</small>' : ''), Bayes.calcular(c, { lectura: l.id }).post); }).join('') +
      fila('Combinado', r.post) +
      '<p class="res__nota">Combinado: ' + esc(modo.toLowerCase()) + '. Donde una lectura no cargó un peso, cuenta la tuya. ' + queEs('desacuerdo') + '</p>' +
      (disc.length ? '<h3 class="res__t">Dónde más discrepan</h3><div class="imps">' + disc.map(function (o) {
        return '<button type="button" class="imp" data-accion="selDato" data-id="' + o.e.id + '"><span class="imp__t"><b>E' + (o.k + 1) + '</b> ' + esc(o.e.titulo || 'Sin título') + '</span>' +
          '<span class="imp__v">×' + (o.f >= 10 ? Math.round(o.f) : o.f.toLocaleString('es', { maximumFractionDigits: 1 })) + '</span></button>';
      }).join('') + '</div><p class="res__nota">Cuántas veces más espera el dato la lectura más alta que la más baja, en la hipótesis donde más difieren.</p>' :
      '<p class="vacio">Todavía no hay pesos en desacuerdo.</p>');
  }

  /* Las auxiliares en uso, en la sensibilidad: el resultado sin cada una. */
  function auxEnUso(c) {
    var out = [];
    c.hipotesis.forEach(function (h) { (h.aux || []).forEach(function (a) {
      if (c.evidencia.some(function (e) { return e.aux && e.aux[h.id] && e.aux[h.id].a === a.id; })) out.push({ h: h, a: a });
    }); });
    return out;
  }
  function auxSens(c, H) {
    return auxEnUso(c).map(function (x) {
      return '<div class="dist"><span class="dist__et">Sin «' + esc(x.a.nombre || 'auxiliar') + '»</span>' +
        barraApilada(Bayes.calcular(c, { sinAux: x.a.id }).post.map(function (y) { return y.p; }), H) + '</div>';
    }).join('');
  }

  /* La razón entre las dos más probables: el dato que más impacta, en grande y
     dicho en palabras para este caso. */
  function razon(c, r, a, b) {
    var H = c.hipotesis, pa = r.post[a].p, pb = r.post[b].p, q = pb > 0 ? pa / pb : Infinity;
    var qp = r.priors[b] > 0 ? r.priors[a] / r.priors[b] : Infinity;
    var veces = function (x) { return x >= 100 ? Math.round(x).toLocaleString('es') : x.toLocaleString('es', { maximumFractionDigits: x < 10 ? 1 : 0 }); };
    var nA = '<b style="color:' + H[a].color + '">' + esc(H[a].nombre) + '</b>', nB = '<b style="color:' + H[b].color + '">' + esc(H[b].nombre) + '</b>';
    var texto = q < 1.05 ? nA + ' y ' + nB + ' quedan prácticamente empatadas: la evidencia no decide entre ellas.' :
      'Con la evidencia y los priors cargados, ' + nA + ' es <b>' + veces(q) + ' veces</b> más probable que ' + nB + (H.length > 2 ? ', la segunda' : '') + '.';
    var antes = Math.abs(q - qp) / Math.max(qp, 1e-9) > 0.02 ?
      ' Antes de la evidencia la razón era ' + Bayes.odds(r.priors[a], r.priors[b]) + (q > qp ? ': los datos la ampliaron.' : ': los datos la redujeron.') :
      ' Es la misma razón que daban los priors: los datos no la movieron.';
    return '<div class="razon"><p class="razon__v">' + Bayes.odds(pa, pb) + '</p>' +
      '<p class="razon__d">' + texto + antes + '</p></div>';
  }

  /* En pantallas chicas las pestañas no entran: una sola, centrada, con flechas. */
  function tabPag(tabs) {
    var k = tabs.findIndex(function (t) { return t[0] === ui.resTab; }), n = tabs.length;
    var ant = tabs[(k - 1 + n) % n], sig = tabs[(k + 1) % n];
    return '<div class="tabpag">' +
      '<button type="button" class="ico" data-accion="resTab" data-t="' + ant[0] + '" aria-label="' + ant[1] + '">‹</button>' +
      '<p class="tabpag__t">' + tabs[k][1] + '<small>' + (k + 1) + ' / ' + n + '</small></p>' +
      '<button type="button" class="ico" data-accion="resTab" data-t="' + sig[0] + '" aria-label="' + sig[1] + '">›</button></div>';
  }

  function influencia(c, r, a) {
    var H = c.hipotesis;
    var imp = r.items.map(function (it, k) { return { k: k, it: it }; })
      .filter(function (o) { return Math.abs(o.it.impacto) > 0.0005; })
      .sort(function (p, q) { return Math.abs(q.it.impacto) - Math.abs(p.it.impacto); })
      .slice(0, 10);
    if (!imp.length) return '<p class="vacio">Ningún dato mueve todavía a «' + esc(H[a].nombre) + '».</p>';
    var max = Math.abs(imp[0].it.impacto);
    return '<p class="res__nota">Cuánto cambiaría «' + esc(H[a].nombre) + '» si se quitara cada dato. ' + queEs('medidas') + '</p><div class="imps">' + imp.map(function (o) {
      var e = c.evidencia[o.k], sube = o.it.impacto > 0;
      return '<button type="button" class="imp" data-accion="selDato" data-id="' + e.id + '"><span class="imp__t"><b>E' + (o.k + 1) + '</b> ' + esc(e.titulo || 'Sin título') + '</span>' +
        '<span class="imp__pista"><span class="imp__barra ' + (sube ? 'sube' : 'baja') + '" style="width:' + (Math.abs(o.it.impacto) / max * 100) + '%"></span></span>' +
        '<span class="imp__v">' + (sube ? '+' : '−') + (Math.abs(o.it.impacto) * 100).toLocaleString('es', { maximumFractionDigits: 1 }) + ' pp</span></button>';
    }).join('') + '</div>';
  }

  function bitacora(c) {
    var b = c.bitacora || [];
    return '<p class="res__nota">Revelado el ' + fecha(c.revelado.t) + '. ' +
      (b.length ? b.length + ' ajuste' + (b.length > 1 ? 's' : '') + ' después:' : 'Sin ajustes desde la revelación.') + '</p>' +
      (b.length ? '<ul class="bitacora">' + b.slice(0, 30).map(function (x) { return '<li><time>' + fecha(x.t) + '</time> ' + esc(x.texto) + '</li>'; }).join('') + '</ul>' : '');
  }

  function velo(c) {
    var n = c.evidencia.length;
    return '<div class="velo"><div class="sello" aria-hidden="true"><span>Σ</span></div>' +
      '<div><p class="velo__t">Resultado sellado</p>' +
      '<p class="velo__d">Pesá cada dato por sí mismo. El posterior, la trayectoria y la fuerza de cada dato quedan ocultos hasta que decidas revelarlos.</p></div>' +
      '<a class="btn btn--rubrica" href="#revelacion">Ir a la revelación' + (n ? ' (' + n + ' datos)' : '') + '</a></div>';
  }

  /* ── Vista: Taller ──────────────────────────────────────────────── */

  function pintarTaller() {
    var c = caso(), v = $('#v-taller');
    // una sola lista: los casos propios y, aparte, una copia limpia de cada plantilla
    var opciones = '<optgroup label="Tus casos">' + estado.casos.map(function (x) {
      return '<option value="' + x.id + '"' + (x.id === c.id ? ' selected' : '') + '>' + esc(x.titulo || 'Sin título') + '</option>';
    }).join('') + '</optgroup>'; // crear (en blanco o desde una plantilla) va en «Caso nuevo»
    if (!dato(c, ui.sel)) {
      var pasan = c.evidencia.filter(function (e) { return pasa(c, e, ui.filtro); });
      ui.sel = pasan.length ? pasan[0].id : null;
    }
    var lista = visibles(c);

    v.innerHTML = '' +
    '<div class="barra">' +
      '<label class="barra__caso"><span class="visually-hidden">Caso</span>' + icono('libro') + '<select data-accion="elegir" aria-label="Caso">' + opciones + '</select></label>' +
      '<div class="barra__acc" role="toolbar" aria-label="Acciones del caso">' +
        boton('deshacer', 'deshacer', 'Deshacer (Ctrl+Z)') +
        boton('rehacer', 'rehacer', 'Rehacer (Ctrl+Mayús+Z)') +
        boton('nuevo', 'mas', 'Caso nuevo: en blanco o desde una plantilla') +
        boton('compartir', 'compartir', 'Compartir el resultado: imagen o informe PDF') +
        boton('reiniciar', 'reiniciar', 'Reiniciar valores') +
        boton('borrar', 'papelera', 'Borrar este caso', 'ico--peligro') +
        // lo que no se usa a cada rato, en el menú
        '<details class="menu"><summary class="ico" title="Más acciones" aria-label="Más acciones">' + icono('mas3') + '</summary>' +
          '<div class="menu__lista" role="menu">' +
            itemMenu('duplicar', 'copiar', 'Duplicar caso') +
            itemMenu('enlace', 'enlace', 'Copiar enlace del caso') +
            itemMenu('versiones', 'reloj', 'Versiones anteriores') +
            itemMenu('markdown', 'documento', 'Informe en Markdown') +
            itemMenu('exportar', 'bajar', 'Exportar como archivo') +
            itemMenu('importar', 'subir', 'Importar archivo') +
          '</div></details>' +
      '</div>' +
      '<label class="interruptor" title="Modo revelación: oculta el resultado hasta que lo reveles explícitamente">' +
        '<input type="checkbox" data-accion="sellar"' + (c.sellado ? ' checked' : '') + '><span class="interruptor__pista"></span><span class="interruptor__t">Sellar</span></label>' +
    '</div>' +

    (ui.volver ? '<a class="volver" href="' + esc(ui.volver.url) + '">← Volver a ' + esc(ui.volver.origen) + '</a>' : '') +
    '<header class="caso-cab">' +
      '<input class="caso-cab__titulo" data-campo="titulo" value="' + esc(c.titulo) + '" placeholder="Título del caso" aria-label="Título del caso">' +
      '<textarea data-lenis-prevent class="caso-cab__desc" data-campo="desc" rows="2" placeholder="La pregunta, el contexto, el conocimiento de fondo que se da por sentado." aria-label="Descripción">' + esc(c.desc) + '</textarea>' +
    '</header>' +

    '<section class="hero" data-hero aria-live="polite"></section>' +

    '<div class="subtabs subtabs--main" role="tablist">' +
      '<button type="button" role="tab" aria-selected="' + (ui.tab === 'ev') + '" class="' + (ui.tab === 'ev' ? 'on' : '') + '" data-accion="tab" data-t="ev"><span class="seccion__num">II</span> Evidencia <small>' + c.evidencia.length + '</small></button>' +
      '<button type="button" role="tab" aria-selected="' + (ui.tab === 'hip') + '" class="' + (ui.tab === 'hip' ? 'on' : '') + '" data-accion="tab" data-t="hip"><span class="seccion__num">I</span> Hipótesis y priors <small>' + c.hipotesis.length + '</small></button>' +
    '</div>' +

    (ui.tab === 'hip' ?
      '<section class="seccion">' +
        '<div class="seccion__barra"><p class="seccion__ayuda">Excluyentes entre sí. Su prior: qué tan probable es cada una antes de los datos. <a href="#enciclopedia/priors">¿De dónde sale un prior?</a></p>' +
        '<button type="button" class="btn btn--rubrica btn--mas" data-accion="addHip">' + icono('mas') + 'Hipótesis</button></div>' +
        '<p class="norma" data-norma hidden></p>' +
        '<div class="hips">' + c.hipotesis.map(function (h) { return tarjetaHip(c, h); }).join('') + '</div>' +
        evaluadoresHtml(c) +
      '</section>'
    :
      '<section class="seccion">' +
        '<div class="seccion__barra"><p class="seccion__ayuda">Para cada dato y cada hipótesis: <i>si esta fuera verdadera, ¿cuánto esperaría encontrar esto?</i> <a href="#enciclopedia/escalas">Las escalas</a></p>' +
        '<div class="seccion__acc">' +
          ((c.lecturas || []).length ? '<label class="pesa"><span>Pesa ' + queEs('desacuerdo') + '</span><select data-pesa aria-label="De quién son los pesos que se cargan"><option value="">Tu lectura</option>' +
            c.lecturas.map(function (l) { return '<option value="' + l.id + '"' + (activa(c) === l ? ' selected' : '') + '>' + esc(l.nombre || 'Sin nombre') + '</option>'; }).join('') + '</select></label>' : '') +
          '<div class="seg" role="group" aria-label="Vista de la evidencia">' +
          '<button type="button" data-accion="vistaEv" data-v="ficha" aria-pressed="' + (ui.vistaEv === 'ficha') + '">Ficha</button>' +
          '<button type="button" data-accion="vistaEv" data-v="matriz" aria-pressed="' + (ui.vistaEv === 'matriz') + '">Matriz</button>' +
          '<button type="button" data-accion="vistaEv" data-v="red" aria-pressed="' + (ui.vistaEv === 'red') + '">Diagrama</button></div>' +
        '<button type="button" class="btn btn--rubrica btn--mas" data-accion="addDato" title="Agregar un dato de evidencia">' + icono('mas') + 'Evidencia</button></div></div>' +
        (activa(c) && ui.vistaEv !== 'red' ? '<p class="lec-activa">Cargando la lectura de <b>' + esc(activa(c).nombre || 'sin nombre') + '</b>' + (activa(c).escuela ? ' (' + esc(activa(c).escuela) + ')' : '') +
          '. Lo que se elija acá es suyo, no tuyo. <button type="button" class="ev__enlace" data-accion="pesarComo" data-id="">Volver a tu lectura</button>' + queEs('desacuerdo') + '</p>' : '') +
        (ui.vistaEv === 'red' ? red(c) :
        filtros(c) +
        (ui.vistaEv === 'matriz' ? matriz(c, lista) :
        '<div class="md">' +
          '<nav class="md__lista" aria-label="Datos">' + listaPaginada(c, lista) +
            '</nav>' +
          '<div class="md__det">' + detalleDato(c, lista) + '</div>' +
        '</div>')) +
      '</section>') +

    '';

    refrescar();
    vigilarHero();
    botonesHistoria();
    if (ui.tab === 'ev' && ui.vistaEv === 'red') activarRed(c);
    if (guia != null) marcarGuia(); // la vista se rehízo: el resaltado vuelve a su lugar
  }

  /* Mapa de calor de un dato: una celda por hipótesis, más opaca cuanto más la
     espera. Son insumos, no resultados, así que se ven aun sellado. */
  function calor(c, e) {
    return c.hipotesis.map(function (h) {
      var L = Bayes.valor(e.lik && e.lik[h.id], 'expectativa');
      return '<i class="' + (L.inescrutable ? 'x' : '') + '" style="--c:' + h.color + ';opacity:' + (L.inescrutable ? 1 : (0.12 + 0.88 * Math.sqrt(L.p)).toFixed(2)) + '" title="' + esc(h.nombre + ': ' + nivelTxt(e.lik && e.lik[h.id], 'expectativa')) + '"></i>';
    }).join('');
  }

  function itemDato(c, e, k) {
    return '<button type="button" class="li' + (e.id === ui.sel ? ' on' : '') + '" data-accion="selDato" data-id="' + e.id + '">' +
      '<span class="li__n">E' + (k + 1) + '</span>' +
      '<span class="li__t">' + esc(e.titulo || 'Sin título') + '</span>' +
      '<span class="li__calor">' + calor(c, e) + '</span>' +
      '<span class="li__fz" data-lifz></span></button>';
  }

  var CHICA = window.matchMedia('(max-width: 900px)');
  function porPagina() { return CHICA.matches ? 6 : 12; }

  /* La lista se pagina: con 35 datos, una columna infinita no se recorre. La
     página es la del dato seleccionado, salvo que se haya hojeado a mano. */
  /* Filtros de la evidencia. Son sobre los insumos (no sobre resultados), así que
     valen también sellado. «No discrimina»: todas las hipótesis en el mismo nivel. */
  var FILTROS = [['todos', 'Todos'], ['nota', 'Sin nota'], ['plano', 'No discrimina'], ['dep', 'Dependientes']];
  function esPlano(c, e) {
    var ks = c.hipotesis.map(function (h) { return nivelTxt(e.lik && e.lik[h.id], 'expectativa'); });
    return ks.every(function (k) { return k === ks[0]; });
  }
  function pasa(c, e, f) {
    return f === 'nota' ? !conNotas(e) : f === 'plano' ? esPlano(c, e) : f === 'dep' ? (e.dep || 'ind') !== 'ind' || !!e.raiz : true;
  }
  /* Los datos a la vista, con su número real. El seleccionado se queda aunque ya
     no pase (se le acaba de escribir la nota): sale cuando se pasa a otro. */
  function visibles(c) {
    return c.evidencia.map(function (e, k) { return { e: e, k: k }; })
      .filter(function (o) { return o.e.id === ui.sel || pasa(c, o.e, ui.filtro); });
  }
  function cambiarFiltro(c, f) {
    ui.filtro = f; ui.pagina = null;
    var sd = dato(c, ui.sel);
    if (!sd || !pasa(c, sd, ui.filtro)) {
      var pf = c.evidencia.filter(function (x) { return pasa(c, x, ui.filtro); })[0];
      ui.sel = pf ? pf.id : null;
    }
    guardar(); pintar();
  }
  function filtros(c) {
    if (!c.evidencia.length) return '';
    return '<label class="filtros"><span>Mostrar</span><select data-filtro aria-label="Qué datos mostrar">' + FILTROS.map(function (f) {
      var n = c.evidencia.filter(function (e) { return pasa(c, e, f[0]); }).length, on = ui.filtro === f[0];
      return '<option value="' + f[0] + '"' + (on ? ' selected' : '') + (n || on ? '' : ' disabled') + '>' + f[1] + ' · ' + n + '</option>';
    }).join('') + '</select></label>';
  }

  /* Fija ui.pagina dentro de rango (la del dato seleccionado si no se hojeó a
     mano) y devuelve el paginador; vacío si entra todo en una página. */
  function paginador(lista, por) {
    var n = lista.length, paginas = Math.max(1, Math.ceil(n / por)), todos = ui.filtro === 'todos';
    var ks = lista.findIndex(function (o) { return o.e.id === ui.sel; });
    if (ui.pagina == null) ui.pagina = ks < 0 ? 0 : Math.floor(ks / por);
    ui.pagina = Math.min(Math.max(0, ui.pagina), paginas - 1);
    if (paginas < 2) return '';
    var desde = ui.pagina * por;
    var pager = '<div class="pager" data-n="' + paginas + '">' +
      '<button type="button" class="ico" data-accion="pagina" data-p="' + (ui.pagina - 1) + '"' + (ui.pagina ? '' : ' disabled') + ' aria-label="Página anterior">‹</button>';
    for (var i = 0; i < paginas; i++) {
      var a = i * por + 1, b = Math.min(n, (i + 1) * por);
      pager += '<button type="button" class="pager__p' + (i === ui.pagina ? ' on' : '') + '" data-accion="pagina" data-p="' + i + '" title="' + (todos ? 'E' + a + '–E' + b : a + '–' + b + ' de ' + n) + '">' + (i + 1) + '</button>';
    }
    return pager + '<button type="button" class="ico" data-accion="pagina" data-p="' + (ui.pagina + 1) + '"' + (ui.pagina < paginas - 1 ? '' : ' disabled') + ' aria-label="Página siguiente">›</button>' +
      '<span class="pager__r">' + (todos ? 'E' + (desde + 1) + '–E' + Math.min(n, desde + por) : (desde + 1) + '–' + Math.min(n, desde + por) + ' de ' + n) + '</span></div>';
  }

  function listaPaginada(c, lista) {
    var pager = paginador(lista, porPagina()), desde = ui.pagina * porPagina();
    return pager + lista.slice(desde, desde + porPagina()).map(function (o) { return itemDato(c, o.e, o.k); }).join('');
  }
  function vacioFiltro() {
    var f = FILTROS.filter(function (x) { return x[0] === ui.filtro; })[0];
    return '<div class="vacio md__vacio">Ningún dato en «' + f[1] + '». <button type="button" class="btn btn--chico" data-accion="filtro" data-f="todos">Ver todos</button></div>';
  }

  /* Matriz: datos × hipótesis, para cargar rápido. Cada celda es un
     desplegable teñido del color de su hipótesis según cuánto espera el dato
     (el mismo calor de la lista). Son insumos: se ven aun sellado; la fuerza no. */
  function celdaEstilo(h, entrada) {
    var L = Bayes.valor(entrada, 'expectativa');
    // la celda se llena en proporción a su probabilidad: 50 % es media celda
    return '--c:' + h.color + ';--p:' + (L.inescrutable ? 0 : Math.max(1.5, L.p * 100)).toFixed(1) + '%';
  }
  /* Lo que se lee en la celda: el nombre del nivel; en pantalla chica, su
     valor de cálculo, que siempre entra. El desplegable va encima, invisible. */
  function celdaTexto(en) {
    if (en && en.v != null && en.v !== '') return '<span class="mz__l">= ' + num(en.v) + '</span><span class="mz__p">' + pct(+en.v) + '</span>';
    var rg = rangoDe(en, 'expectativa');
    if (rg) return '<span class="mz__l">' + esc(nivelTxt(en, 'expectativa')) + '</span><span class="mz__p">' + Math.round(rg[0].p * 100) + '–' + pct(rg[1].p) + '</span>';
    var n = ESCALAS.nivel('expectativa', en && en.n) || ESCALAS.nivel('expectativa', 'e4');
    return '<span class="mz__l">' + esc(n.nombre) + '</span><span class="mz__p">' + (n.inescrutable ? '?' : pct(n.p)) + '</span>';
  }
  function celda(e, h) {
    var c = caso(), en = likDe(c, e, h, activa(c)), esNum = en && en.v != null && en.v !== '';
    var actual = esNum || rangoDe(en, 'expectativa') ? '=' : (en && en.n) || 'e4';
    return '<span class="mz__c' + (actual === 'ex' ? ' x' : '') + '" role="cell" style="' + celdaEstilo(h, en) + '">' + celdaTexto(en) +
      (Bayes.auxDe(e, h) ? '<b class="mz__a" title="Lo absorbe «' + esc(Bayes.auxDe(e, h).a.nombre || 'una auxiliar') + '»: la celda es el peso sin ella">A</b>' : '') +
      '<select data-celda="' + refPeso(c, e, h) + '" aria-label="' + esc((e.titulo || 'Dato') + ' bajo ' + h.nombre) + '">' +
      ESCALAS.expectativa.map(function (n) { return '<option value="' + n.k + '"' + (n.k === actual ? ' selected' : '') + '>' + esc(n.nombre) + '</option>'; }).join('') +
      opcionNumero(en) + '</select></span>';
  }

  /* El número va abajo de todo, en la misma opción que lo edita. Con número, lo
     elegido es una opción oculta: así elegir «editar» siempre dispara el cambio. */
  function opcionNumero(en) {
    var esNum = en && en.v != null && en.v !== '';
    var rg = rangoDe(en, 'expectativa');
    return '<option value="num">' + (esNum ? 'Número: ' + num(en.v) + ' · editar' : 'Número…') + '</option>' +
      (esNum || rg ? '<option value="=" hidden disabled selected>' + (rg ? esc(nivelTxt(en, 'expectativa')) : '') + '</option>' : '');
  }

  /* Pone una celda al día con lo guardado, sin reemplazar el desplegable (así
     no se corta la búsqueda por inicial a medio escribir). Y su calor en la lista. */
  function repintarCelda(c, ref, foco) {
    var rr = deRef(c, ref), e = rr.e, h = rr.h;
    var sel = $('[data-celda="' + ref + '"]');
    if (!sel || !e || !h) return;
    var cel = sel.parentNode, en = likDe(c, e, h, rr.l), esNum = en && en.v != null && en.v !== '';
    cel.style.cssText = celdaEstilo(h, en);
    cel.classList.toggle('x', !esNum && !!en && en.n === 'ex');
    $$('.mz__l, .mz__p', cel).forEach(function (x) { x.remove(); });
    cel.insertAdjacentHTML('afterbegin', celdaTexto(en));
    $$('option[value="num"], option[value="="]', sel).forEach(function (o) { o.remove(); });
    sel.insertAdjacentHTML('beforeend', opcionNumero(en));
    sel.value = esNum ? '=' : (en && en.n) || 'e4';
    var li = $('.li[data-id="' + e.id + '"] .li__calor'); if (li) li.innerHTML = calor(c, e);
    if (foco) sel.focus();
  }

  /* El número directo desde la matriz: 0–1, con coma o punto; «30 %» o «30» es 0,3. */
  function numeroCelda(ref, inicial) {
    var c = caso(), rr = deRef(c, ref), e = rr.e, h = rr.h;
    repintarCelda(c, ref); // la celda vuelve a mostrar lo guardado hasta que se acepte
    var en = likDe(c, e, h, rr.l);
    var v = inicial != null ? inicial : en && en.v != null && en.v !== '' ? num(en.v) : '';
    pedir({
      titulo: 'Valor numérico',
      texto: 'Cuánto esperaría «' + (e.titulo || 'este dato') + '» si «' + h.nombre + '» fuera verdadera: entre 0 y 1, o en porcentaje.',
      cuerpo: '<input class="dlg__num" inputmode="decimal" autocomplete="off" placeholder="0,3 o 30 %" value="' + esc(v) + '" aria-label="Valor" autofocus>',
      aceptar: 'Fijar'
    }, function (_, d) {
      var t = $('.dlg__num', d).value.trim();
      if (t === v && inicial == null) return; // sin tocar: se conserva el valor exacto (1/3 no pasa a 0,333)
      t = t.replace(',', '.');
      var x = parseFloat(t);
      if (isNaN(x)) return;
      if (/%$/.test(t) || x > 1) x /= 100;
      fijarEntrada(c, ref, { v: Math.min(1, Math.max(0, x)) });
      guardar(); repintarCelda(c, ref, true); refrescar();
    });
    var campo = $('.dlg__num'); // el cursor después de lo ya escrito (el dígito que abrió el diálogo)
    if (campo) campo.setSelectionRange(campo.value.length, campo.value.length);
  }
  /* Las notas de un dato, siempre en el mismo lugar: con notas, su cantidad y abre
     la más reciente; sin notas, atenuado, y abre una nueva. */
  function botonNotas(e) {
    var n = (e.notas || []).length;
    return '<button type="button" class="notas-b' + (n ? ' notas-b--con' : '') + '" data-accion="notasDato" data-id="' + e.id + '" title="' + (n ? 'Ver la nota más reciente' : 'Escribir una nota') + '">' +
      (n ? n + (n > 1 ? ' notas' : ' nota') : '+ Nota') + '</button>';
  }

  function matriz(c, lista) {
    var por = CHICA.matches ? 10 : 20, pager = paginador(lista, por), desde = ui.pagina * por, H = c.hipotesis;
    if (!c.evidencia.length) return '<div class="vacio md__vacio">Todavía no hay datos. Agregá el primero: un hecho que alguna hipótesis espere más que otra.</div>';
    if (!lista.length) return vacioFiltro();
    return pager +
      // en el celular, las columnas se nombran en una leyenda (con su número) en vez de un encabezado angosto
      '<p class="mz__leyenda" aria-hidden="true">' + H.map(function (h, i) { return '<span style="--c:' + h.color + '"><b>' + (i + 1) + '</b><i></i>' + esc(h.nombre) + '</span>'; }).join('') + '</p>' +
      '<div class="mz" style="--n:' + H.length + '" role="table" aria-label="Datos por hipótesis">' +
      '<div class="mz__f mz__cab" role="row"><span class="mz__t" role="columnheader">Dato</span>' + H.map(function (h) {
        return '<span class="mz__h" role="columnheader" style="--c:' + h.color + '" title="' + esc(h.nombre) + '"><i></i>' + esc(h.nombre) + '</span>';
      }).join('') + '<span class="mz__no" role="columnheader" title="Notas">' + icono('nota') + '</span><span class="mz__fz" role="columnheader">Fuerza</span></div>' +
      lista.slice(desde, desde + por).map(function (o) {
        var e = o.e;
        return '<div class="mz__f" role="row" data-mz="' + e.id + '">' +
          '<button type="button" class="mz__t" role="rowheader" data-accion="selFicha" data-id="' + e.id + '" title="Abrir en la ficha"><b>E' + (o.k + 1) + '</b><span class="mz__tt">' + esc(e.titulo || 'Sin título') +
            (raizDe(c, e) ? '<small class="mz__raiz">↳ ' + etiqueta(c, raizDe(c, e)) + '</small>' : '') +
            '</span></button>' +
          H.map(function (h) { return celda(e, h); }).join('') +
          '<span class="mz__no" role="cell">' + botonNotas(e) + '</span>' +
          '<span class="mz__fz" role="cell" data-mzfz></span></div>';
      }).join('') + '</div>' +
      '<p class="res__nota"><span class="mz__ayuda-d">En una celda enfocada, la inicial elige el nivel, un dígito abre el número directo y Tab pasa a la siguiente.</span><span class="mz__ayuda-m">Tocá una celda para elegir el nivel o «Número…».</span> Cada celda se llena en proporción a su probabilidad; el ícono de cada fila abre sus notas.</p>';
  }

  function vecino(c, k, lado) {
    if (k < 0) return '<span></span>';
    var e = c.evidencia[k];
    return '<button type="button" class="md__paso md__paso--' + lado + '" data-accion="selDato" data-id="' + e.id + '" title="' + esc(e.titulo) + '">' +
      (lado === 'ant' ? '<span class="md__flecha">←</span>' : '') +
      '<span class="md__vt"><small>E' + (k + 1) + '</small><b>' + esc(e.titulo || 'Sin título') + '</b></span>' +
      (lado === 'sig' ? '<span class="md__flecha">→</span>' : '') + '</button>';
  }

  function detalleDato(c, lista) {
    if (!c.evidencia.length) return '<div class="vacio md__vacio">Todavía no hay datos. Agregá el primero: un hecho que alguna hipótesis espere más que otra.</div>';
    var j = lista.findIndex(function (o) { return o.e.id === ui.sel; });
    if (j < 0) return vacioFiltro();
    var k = lista[j].k, todos = ui.filtro === 'todos';
    return tarjetaDato(c, c.evidencia[k], k) +
      '<nav class="md__nav" aria-label="Recorrer datos">' +
        vecino(c, j > 0 ? lista[j - 1].k : -1, 'ant') +
        '<span class="md__pos">' + (j + 1) + '<small> / ' + lista.length + (todos ? '' : ' filtrados') + '</small></span>' +
        (j < lista.length - 1 ? vecino(c, lista[j + 1].k, 'sig') : todos ?
          '<button type="button" class="md__paso md__paso--sig" data-accion="addDato"><span class="md__flecha">+</span><span class="md__vt"><b>Nuevo dato</b></span></button>' : '<span></span>') +
      '</nav>';
  }

  function tarjetaHip(c, h) {
    return '<article class="hip" data-h="' + h.id + '" style="--c:' + h.color + '">' +
      '<div class="hip__cab">' +
        '<details class="paleta"><summary class="hip__color" title="Color" aria-label="Elegir color"></summary>' +
          '<div class="paleta__grid" role="listbox" aria-label="Color de la hipótesis">' + PALETA.map(function (col) {
            return '<button type="button" role="option" aria-selected="' + (col === h.color) + '" class="paleta__c' + (col === h.color ? ' on' : '') + '" style="--c:' + col + '" data-accion="color" data-c="' + col + '" aria-label="' + col + '"></button>';
          }).join('') + '</div></details>' +
        '<input class="hip__nombre" value="' + esc(h.nombre) + '" data-hcampo="nombre" placeholder="Nombre de la hipótesis" aria-label="Nombre">' +
        '<span class="hip__prior" data-priornorm></span>' +
        (c.hipotesis.length > 2 ? '<button type="button" class="quitar" data-accion="quitarHip" title="Quitar hipótesis" aria-label="Quitar hipótesis">×</button>' : '') +
      '</div>' +
      '<textarea class="hip__desc" rows="1" data-hcampo="desc" placeholder="Qué afirma, en una línea." aria-label="Descripción">' + esc(h.desc) + '</textarea>' +
      '<div class="hip__sel"><span class="et">Prior</span>' + selector('credencia', h.prior, 'prior:' + h.id, h.color) + '</div>' +
      '<div class="ajustes">' + presuncionHtml(h) + auxiliaresHtml(c, h) + '</div>' +
    '</article>';
  }

  /* Efecto de un ajuste sobre su hipótesis: una pista con dos marcas, hueca
     para «sin» y llena para «con», unidas por un tramo de su color. */
  function efectoHtml(sin, con, color, et) {
    var a = sin * 100, b = con * 100, lo = Math.min(a, b), hi = Math.max(a, b);
    return '<span class="efecto__et">' + et + '</span>' +
      '<span class="efecto__pista" style="--c:' + color + '" aria-hidden="true"><i class="efecto__seg" style="left:' + lo.toFixed(1) + '%;width:' + (hi - lo).toFixed(1) + '%"></i>' +
        '<i class="efecto__sin" style="left:' + a.toFixed(1) + '%"></i><i class="efecto__con" style="left:' + b.toFixed(1) + '%"></i></span>' +
      '<span class="efecto__v">' + pct(sin) + ' → <b>' + pct(con) + '</b></span>';
  }

  /* Lecturas de otros evaluadores (VII.6). La activa es la que se está cargando
     en la ficha y la matriz; sin activa, la propia. */
  function lectura(c, id) { return (c.lecturas || []).filter(function (l) { return l.id === id; })[0] || null; }
  function activa(c) { return (ui.lectura && lectura(c, ui.lectura)) || null; }
  function likDe(c, e, h, l) { return l ? l.lik && l.lik[e.id] && l.lik[e.id][h.id] : e.lik && e.lik[h.id]; }
  function cargados(c, l) { var n = 0; Object.keys(l.lik || {}).forEach(function (k) { if (dato(c, k)) n += Object.keys(l.lik[k]).length; }); return n; }
  /* La ref de un peso, y de vuelta: 'lik:e:h' o 'lec:l:e:h'. */
  function refPeso(c, e, h) { var l = activa(c); return l ? 'lec:' + l.id + ':' + e.id + ':' + h.id : 'lik:' + e.id + ':' + h.id; }
  function deRef(c, ref) {
    var p = ref.split(':'), o = p[0] === 'lec' ? 1 : 0;
    return { l: o ? lectura(c, p[1]) : null, e: dato(c, p[1 + o]), h: hip(c, p[2 + o]) };
  }
  var MODOS = [['banda', 'Tu lectura al centro; el desacuerdo ensancha la banda'], ['igual', 'Peso igual (Matheson): cada escuela, una voz'], ['propia', 'Sólo tu lectura']];

  function evaluadoresHtml(c) {
    var ls = c.lecturas || [], total = c.evidencia.length * c.hipotesis.length, modo = c.desacuerdo || 'banda';
    var voz = function (l) { return (l.escuela || '').trim() ? l.escuela.trim().toLowerCase() : '\u0000' + l.id; };
    var grupos = [];
    ls.forEach(function (l) {
      var g = grupos.filter(function (x) { return x.voz === voz(l); })[0];
      if (!g) grupos.push(g = { voz: voz(l), esc: (l.escuela || '').trim(), ls: [] });
      g.ls.push(l);
    });
    var fila = function (l) {
      var n = cargados(c, l), activo = activa(c) === l;
      return '<div class="eval' + (activo ? ' eval--activo' : '') + '" data-lec="' + l.id + '">' +
        '<span class="eval__ini" aria-hidden="true">' + esc(((l.nombre || '?').trim()[0] || '?').toUpperCase()) + '</span>' +
        '<span class="eval__quien"><input class="eval__nombre" data-lcampo="nombre" value="' + esc(l.nombre) + '" placeholder="Nombre: «Shoemaker»" aria-label="Nombre del evaluador">' +
          '<input class="eval__esc" data-lcampo="escuela" value="' + esc(l.escuela) + '" placeholder="Escuela o tradición" aria-label="Escuela"></span>' +
        '<span class="eval__carga" title="' + n + ' de ' + total + ' pesos cargados"><span class="costo"><i style="width:' + (total ? n / total * 100 : 0).toFixed(1) + '%"></i></span><span class="costo__n">' + n + ' / ' + total + '</span></span>' +
        '<button type="button" class="btn btn--chico' + (activo ? ' btn--rubrica' : '') + '" data-accion="pesarComo" data-id="' + (activo ? '' : l.id) + '">' + (activo ? 'Cargando: volver a la tuya' : 'Cargar sus pesos') + '</button>' +
        '<button type="button" class="quitar" data-accion="quitarLec" title="Quitar el evaluador" aria-label="Quitar el evaluador">×</button></div>';
    };
    var DESC = { banda: 'Tu lectura queda al centro; donde los demás leen otra cosa, la banda del resultado se abre. El desacuerdo se ve como incertidumbre, sin llevar todo a 50 %.',
      igual: 'El centro es la media geométrica de todas las voces, y los de una misma escuela cuentan como una sola (Matheson).',
      propia: 'Sólo cuenta tu lectura; las demás quedan a la vista, al lado de cada peso y en «Lecturas».' };
    return '<section class="evals">' +
      '<div class="evals__cab"><h3 class="res__t">Evaluadores</h3>' + queEs('desacuerdo') + '<button type="button" class="btn btn--chico" data-accion="addLec">+ Evaluador</button></div>' +
      '<p class="evals__ayuda">Otras lecturas de la misma evidencia: un especialista, otra tradición, vos mismo en otro momento. Cada una carga sus propios pesos.</p>' +
      (ls.length ? '<div class="evals__modo"><span class="chips" role="radiogroup" aria-label="Cómo entra el desacuerdo">' + [['banda', 'Tu lectura al centro'], ['igual', 'Peso igual'], ['propia', 'Sólo la tuya']].map(function (m) {
          return '<button type="button" role="radio" aria-checked="' + (modo === m[0]) + '" class="chip' + (modo === m[0] ? ' on' : '') + '" data-accion="modoDes" data-v="' + m[0] + '">' + m[1] + '</button>';
        }).join('') + '</span><p class="evals__desc">' + DESC[modo] + '</p></div>' +
        grupos.map(function (g) {
          // el encabezado sólo cuando agrupa: con uno solo, la escuela ya está en su campo
          return '<div class="escuela">' + (g.esc && g.ls.length > 1 ? '<p class="escuela__t">' + esc(g.esc) + ' <small>' + g.ls.length + ' evaluadores, una voz</small></p>' : '') + g.ls.map(fila).join('') + '</div>';
        }).join('') : '') + '</section>';
  }

  /* Junto a cada peso, cómo lo pesaron las demás lecturas. */
  function otrasLecturas(c, e, h) {
    var ls = c.lecturas || [], l0 = activa(c);
    if (!ls.length) return '';
    var items = (l0 ? [{ n: 'Tu lectura', en: likDe(c, e, h, null), siempre: true }] : []).concat(ls.filter(function (l) { return l !== l0; }).map(function (l) {
      return { n: l.nombre || 'Sin nombre', en: likDe(c, e, h, l) };
    }));
    return '<p class="lecs">' + items.map(function (x) {
      return '<span><i>' + esc(x.n) + '</i> ' + (x.en || x.siempre ? esc(nivelTxt(x.en, 'expectativa')) : '—') + '</span>';
    }).join('') + '</p>';
  }

  /* Auxiliares (VII.4): lo que la hipótesis necesita para absorber un dato
     adverso. Cada una con su P(A | H) fijado por lo que la teoría decía antes del
     dato, y la pregunta de Schindler: ¿la pedía la teoría antes? */
  var ANTES = [['', 'Sin decidir'], ['si', 'Sí: la teoría ya la pedía'], ['no', 'No: sólo la motiva el dato (ad hoc)']];
  function auxiliaresHtml(c, h) {
    var l = h.aux || [];
    if (!l.length) return '<div class="ajuste ajuste--vacio"><p><b>Auxiliar</b> lo que la hipótesis necesita suponer para absorber un dato adverso; cuesta su propia probabilidad. ' + queEs('auxiliares') + '</p>' +
      '<button type="button" class="btn btn--chico" data-accion="addAux">+ Declarar una</button></div>';
    return l.map(function (a) {
      var usos = c.evidencia.filter(function (e) { return e.aux && e.aux[h.id] && e.aux[h.id].a === a.id; });
      var pa = Bayes.valor(a.prior, 'credencia').p;
      return '<div class="ajuste aux' + (a.antes === 'no' ? ' aux--adhoc' : '') + '" data-aux="' + a.id + '">' +
        '<div class="ajuste__cab"><span class="ajuste__eti">Auxiliar</span>' + queEs('auxiliares') +
          '<button type="button" class="quitar" data-accion="quitarAux" title="Quitar la auxiliar" aria-label="Quitar la auxiliar">×</button></div>' +
        '<input class="aux__nombre" data-acampo="nombre" value="' + esc(a.nombre) + '" placeholder="Nombre: «el desarrollo doctrinal»" aria-label="Nombre de la auxiliar">' +
        '<div class="aux__par">' +
          '<span class="aux__k">Si la hipótesis es verdadera, ¿qué tan probable es, con lo que se sabía antes del dato?</span>' +
          '<span class="aux__v"><select data-acampo="prior" aria-label="P(A | H) antes del dato">' +
            ESCALAS.credencia.map(function (n) { return '<option value="' + n.k + '"' + ((a.prior && a.prior.n) === n.k ? ' selected' : '') + '>' + n.nombre + '</option>'; }).join('') + '</select>' +
            '<span class="costo" title="P(A | H): lo que la hipótesis se juega en este supuesto"><i style="width:' + (pa * 100).toFixed(1) + '%"></i></span><span class="costo__n">' + pct(pa) + '</span></span>' +
        '</div>' +
        '<div class="aux__par">' +
          '<span class="aux__k">¿La teoría la pedía antes del dato?</span>' +
          '<span class="chips" role="radiogroup" aria-label="¿La pedía la teoría antes del dato?">' + [['si', 'Sí'], ['', 'Sin decidir'], ['no', 'No: ad hoc']].map(function (x) {
            var on = (a.antes || '') === x[0];
            return '<button type="button" role="radio" aria-checked="' + on + '" class="chip' + (on ? ' on' : '') + (x[0] === 'no' ? ' chip--adhoc' : '') + '" data-accion="auxAntes" data-v="' + x[0] + '">' + x[1] + '</button>';
          }).join('') + '</span></div>' +
        '<textarea class="ajuste__nota" rows="1" data-acampo="nota" placeholder="Qué decía la teoría antes del dato que absorbe: quién la formuló, cuándo, por qué." aria-label="Razón">' + esc(a.nota) + '</textarea>' +
        '<p class="aux__uso">' + (usos.length ? 'Absorbe ' + usos.map(function (e) {
          return '<button type="button" class="chip chip--dato" data-accion="selDato" data-id="' + e.id + '" title="' + esc(e.titulo || '') + '">' + etiqueta(c, e) + '</button>';
        }).join('') : 'Todavía no absorbe ningún dato: se declara en la ficha del dato, bajo esta hipótesis.') + '</p>' +
        (usos.length ? '<div class="efecto" data-auxefecto></div>' : '') + '</div>';
    }).join('') +
    '<div class="ajuste__mas"><button type="button" class="btn btn--chico" data-accion="addAux">+ Otra auxiliar</button></div>';
  }

  /* La presunción que reclama la hipótesis (VII.2): declarada, con su razón, y
     aplicada sólo si se activa. Su efecto se lee al lado y en «Sensibilidad». */
  function presuncionHtml(h) {
    var p = h.pres;
    if (!p) return '<div class="ajuste ajuste--vacio"><p><b>Presunción</b> la carga de la prueba que esta hipótesis reclama de antemano: «que prueben lo contrario». ' + queEs('presuncion') + '</p>' +
      '<button type="button" class="btn btn--chico" data-accion="addPres">+ Declararla</button></div>';
    return '<div class="ajuste pres' + (p.on ? ' pres--on' : '') + '">' +
      '<div class="ajuste__cab">' +
        '<label class="interruptor interruptor--pres" title="Aplicarla al prior"><input type="checkbox" data-pcampo="on"' + (p.on ? ' checked' : '') + '><span class="interruptor__pista"></span><span class="interruptor__t">Presunción</span></label>' + queEs('presuncion') +
        '<span class="chips" role="radiogroup" aria-label="Fuerza de la presunción">' + ESCALAS.presuncion.map(function (x) {
          return '<button type="button" role="radio" aria-checked="' + (p.n === x.k) + '" class="chip' + (p.n === x.k ? ' on' : '') + '" data-accion="presN" data-n="' + x.k + '" title="' + esc(x.sentido) + '"><b>×' + x.f + '</b> ' + x.nombre.toLowerCase() + '</button>';
        }).join('') + '</span>' +
        '<button type="button" class="quitar" data-accion="quitarPres" title="Quitar la presunción" aria-label="Quitar la presunción">×</button>' +
      '</div>' +
      '<textarea class="ajuste__nota" rows="1" data-pcampo="nota" placeholder="Qué carga de la prueba reclama, y por qué." aria-label="Razón de la presunción">' + esc(p.nota) + '</textarea>' +
      '<div class="efecto" data-presefecto></div></div>';
  }

  function tarjetaDato(c, e, k) {
    var deps = ESCALAS.dependencia.map(function (d) {
      return '<option value="' + d.k + '"' + ((e.dep || 'ind') === d.k ? ' selected' : '') + '>' + d.nombre + '</option>';
    }).join('');
    return '<article class="ev" data-e="' + e.id + '">' +
      '<div class="ev__cab">' +
        '<span class="ev__num">E' + (k + 1) + '</span>' +
        '<textarea class="ev__titulo" rows="1" data-ecampo="titulo" placeholder="El dato, como un hecho: «la tumba fue hallada vacía»" aria-label="Dato">' + esc(e.titulo) + '</textarea>' +
        '<span class="ev__mover">' +
          '<button type="button" class="quitar" data-accion="mover" data-d="-1" title="Subir (Alt+↑)" aria-label="Subir el dato"' + (k ? '' : ' disabled') + '>↑</button>' +
          '<button type="button" class="quitar" data-accion="mover" data-d="1" title="Bajar (Alt+↓)" aria-label="Bajar el dato"' + (k < c.evidencia.length - 1 ? '' : ' disabled') + '>↓</button>' +
        '</span>' +
        '<button type="button" class="quitar" data-accion="quitarDato" title="Quitar dato" aria-label="Quitar dato">×</button>' +
      '</div>' +
      '<textarea data-lenis-prevent class="ev__desc" rows="1" data-ecampo="desc" placeholder="Qué es este dato (opcional)." aria-label="Qué es este dato">' + esc(e.desc) + '</textarea>' +
      notasHtml(c, e) +
      estructuraHtml(c, e) +
      '<div class="ev__filas">' + c.hipotesis.map(function (h) {
        var x = activa(c) ? null : Bayes.auxDe(e, h); // las lecturas ajenas pesan sin auxiliares
        return '<div class="ev__fila" style="--c:' + h.color + '"><span class="ev__h"><i></i>' + esc(h.nombre) +
            (x ? '<small class="ev__sinaux">sin «' + esc(x.a.nombre || 'la auxiliar') + '»</small>' : '') + '</span>' +
          '<div class="ev__pesos">' + selector('expectativa', likDe(c, e, h, activa(c)), refPeso(c, e, h), h.color) + otrasLecturas(c, e, h) + '</div></div>' +
          (x ? '<div class="ev__fila ev__fila--aux" style="--c:' + h.color + '"><span class="ev__h"><small>con «' + esc(x.a.nombre || 'la auxiliar') + '» · ' +
              '<span class="ev__pa">P(A | H) ' + pct(Bayes.valor(x.a.prior, 'credencia').p) + '</span> · ' +
              '<button type="button" class="ev__enlace" data-accion="quitarAbs" data-h="' + h.id + '">no la usa</button></small></span>' +
            selector('expectativa', x.lik, 'aux:' + e.id + ':' + h.id, h.color) + '</div>' : '');
      }).join('') + '</div>' +
      absorbeHtml(c, e) +
      '<div class="ev__pie"><div class="ev__params">' +
      '<label class="ev__dep" title="El dato que gobierna a éste (VII.3): sus pesos se leen sabiendo ya esa raíz"><span>Depende de ' + queEs('primacia') + '</span><select data-ecampo="raiz">' +
        '<option value="">Ninguno</option>' + c.evidencia.filter(function (x) { return x !== e && descendientes(c, e).indexOf(x) < 0; }).map(function (x) {
          return '<option value="' + x.id + '"' + (e.raiz === x.id ? ' selected' : '') + '>' + etiqueta(c, x) + ' · ' + esc((x.titulo || 'Sin título').slice(0, 48)) + '</option>';
        }).join('') + '</select></label>' +
      '<label class="ev__dep"' + (raizDe(c, e) ? ' title="Condicionado a su raíz: la dependencia ya está en los pesos"' : '') + '><span>Independencia ' + queEs('acumulativa') + '</span><select data-ecampo="dep"' + (raizDe(c, e) ? ' disabled' : '') + '>' + deps + '</select></label>' +
      '<label class="ev__dep" title="Qué tan seguro estás de que el hecho ocurrió (actualización de Jeffrey)"><span>Certeza del dato ' + queEs('jeffrey') + '</span><select data-ecampo="cert">' + ESCALAS.certeza.map(function (x) {
        return '<option value="' + x.k + '"' + ((e.cert || 'cierto') === x.k ? ' selected' : '') + '>' + x.nombre + '</option>';
      }).join('') + '</select></label></div>' +
      '<span class="ev__fuerza" data-fuerza></span></div>' +
    '</article>';
  }

  function urlOk(u) { return /^https?:\/\/\S+$/i.test(u || ''); }



  /* Auxiliares que podrían absorber este dato: una línea por dato, con las de
     todas las hipótesis que todavía no lo usan. Al elegir una, esa hipótesis
     pasa a pesarse con y sin el supuesto. */
  function absorbeHtml(c, e) {
    if (activa(c)) return '';
    var libres = c.hipotesis.filter(function (h) { return (h.aux || []).length && !Bayes.auxDe(e, h); });
    if (!libres.length) return '';
    return '<div class="ev__absorbe"><span>¿Alguna hipótesis necesita un supuesto extra para esperar este dato?</span>' +
      '<select data-absorbe aria-label="Auxiliar que absorbe este dato"><option value="">Elegir una auxiliar…</option>' +
      libres.map(function (h) {
        return '<optgroup label="' + esc(h.nombre) + '">' + h.aux.map(function (a) { return '<option value="' + h.id + ':' + a.id + '">' + esc(h.nombre) + ' · ' + esc(a.nombre || 'Sin nombre') + '</option>'; }).join('') + '</optgroup>';
      }).join('') + '</select>' + queEs('auxiliares') + '</div>';
  }

  function estructuraHtml(c, e) {
    var r = raizDe(c, e), hs = hijosDe(c, e), link = function (x) {
      return '<button type="button" class="ev__enlace" data-accion="selDato" data-id="' + x.id + '">' + etiqueta(c, x) + ' · ' + esc(x.titulo || 'Sin título') + '</button>';
    };
    if (!r && !hs.length) return '';
    return '<div class="ev__cond">' +
      (r ? '<p><b>Condicionado a</b> ' + link(r) + '. Pesá cada hipótesis <i>sabiendo ya</i> ese dato: ¿cuánto más esperarías éste? ' + queEs('primacia') + '</p>' : '') +
      (hs.length ? '<p><b>Raíz de</b> ' + hs.map(link).join(', ') + '.</p>' : '') + '</div>';
  }

  /* Notas del dato: las de quien pesa, fechadas, la más reciente primero; cada
     una con referencia opcional (cita y enlace). Se escriben en un editor en el
     lugar; el borrador sobrevive a los repintados. */
  /* Texto enriquecido de las notas. Entrada no confiable (también llega por
     enlace o archivo): sólo quedan estas etiquetas, sin un solo atributo; de lo
     demás queda el texto, salvo script y compañía, que se van enteros. */
  var PERMITIDAS = { B: 1, STRONG: 1, I: 1, EM: 1, U: 1, UL: 1, OL: 1, LI: 1, P: 1, BR: 1, DIV: 1 };
  function limpiarHtml(html) {
    var t = document.createElement('template');
    t.innerHTML = String(html || '').slice(0, 40000);
    (function limpiar(nodo) {
      Array.prototype.slice.call(nodo.childNodes).forEach(function (n) {
        if (n.nodeType === 3) return;
        if (n.nodeType !== 1 || !PERMITIDAS[n.tagName]) {
          if (n.nodeType === 1 && !/^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|TEMPLATE|SVG|MATH|NOSCRIPT)$/i.test(n.tagName)) {
            limpiar(n);
            while (n.firstChild) nodo.insertBefore(n.firstChild, n);
          }
          nodo.removeChild(n); return;
        }
        while (n.attributes.length) n.removeAttribute(n.attributes[0].name);
        limpiar(n);
      });
    })(t.content);
    var d = document.createElement('div'); d.appendChild(t.content);
    return d.innerHTML;
  }
  /* Y en texto plano (para el informe, las vistas previas, la búsqueda). */
  function htmlATexto(html) {
    var d = document.createElement('div'); d.innerHTML = limpiarHtml(html);
    var out = '';
    (function andar(nodo, lista) {
      Array.prototype.slice.call(nodo.childNodes).forEach(function (n) {
        if (n.nodeType === 3) { out += n.nodeValue; return; }
        var tg = n.tagName;
        if (tg === 'BR') { out += '\n'; return; }
        if (tg === 'LI') { out += (out && !/\n$/.test(out) ? '\n' : '') + (lista && lista.tag === 'OL' ? (++lista.n) + '. ' : '- '); andar(n, null); out += '\n'; return; }
        if (tg === 'UL' || tg === 'OL') { andar(n, { tag: tg, n: 0 }); return; }
        if (tg === 'P' || tg === 'DIV') { if (out && !/\n$/.test(out)) out += '\n'; andar(n, lista); out += '\n'; return; }
        andar(n, lista);
      });
    })(d, null);
    return out.replace(/\n{3,}/g, '\n\n').trim();
  }
  function cuerpoNota(n) { return n.html ? limpiarHtml(n.html) : esc(n.texto || '').replace(/\n/g, '<br>'); }

  function fechaNota(iso) { return new Date(iso).toLocaleString('es', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }); }
  function notasHtml(c, e) {
    var ns = (e.notas || []).slice().sort(function (a, b) { return a.t < b.t ? 1 : -1; });
    var todas = ui.notasAbiertas === e.id, vis = todas ? ns : ns.slice(0, 3);
    var borrador = ui.notaEdit && ui.notaEdit.e === e.id && ui.notaEdit.id === 'nueva' && htmlATexto(ui.notaEdit.borrador.html);
    return '<section class="notas" aria-label="Notas">' +
      '<div class="notas__cab"><span class="notas__t">Notas' + (ns.length ? ' <small>' + ns.length + '</small>' : '') + '</span>' +
        '<button type="button" class="notas__mas" data-accion="notaNueva">' + icono('mas') + (borrador ? 'Seguir la nota' : 'Nota') + '</button></div>' +
      (!ns.length ? '<p class="notas__vacio">Por qué pesaste así: tus razones, tus dudas, lo que leíste. Cada nota queda con su fecha, y puede llevar una referencia.</p>' : '') +
      vis.map(function (n) {
        var txt = (n.texto || '').trim() || (n.ref && n.ref.cita) || 'Nota sin texto';
        return '<button type="button" class="nota-p" data-accion="verNota" data-nota="' + n.id + '" aria-label="Abrir la nota del ' + fechaNota(n.t) + '">' +
          '<span class="nota-p__c"><span class="nota-p__f">' + fechaNota(n.t) + (n.ref ? ' <i title="Con referencia">· ref.</i>' : '') + '</span>' +
          '<span class="nota-p__t">' + esc(txt) + '</span></span>' +
          '<span class="nota-p__abrir" aria-hidden="true">' + icono('abrir') + '</span></button>';
      }).join('') +
      (ns.length > 3 ? '<button type="button" class="notas__todas" data-accion="notasTodas">' + (todas ? 'Ver menos' : 'Ver las ' + ns.length + ' notas') + '</button>' : '') +
      '</section>';
  }
  function refHtml(r) {
    if (!r || !((r.cita || '').trim() || urlOk(r.url))) return '';
    return '<p class="nota__ref">' + esc(r.cita || '') + (urlOk(r.url) ? (r.cita ? ' ' : '') + '<a href="' + esc(r.url) + '" target="_blank" rel="noopener noreferrer">' + (r.cita ? 'abrir ↗' : esc(r.url)) + '</a>' : '') + '</p>';
  }
  function guardarNota(c) {
    var ed = ui.notaEdit; if (!ed) return;
    var e = dato(c, ed.e), b = ed.borrador;
    if (!e) { ui.notaEdit = null; return; }
    var html = limpiarHtml(b.html), texto = htmlATexto(html);
    var ref = (b.cita || '').trim() || urlOk((b.url || '').trim()) ? { cita: (b.cita || '').trim(), url: urlOk((b.url || '').trim()) ? b.url.trim() : '' } : null;
    var vacia = !texto && !ref;
    e.notas = e.notas || [];
    if (ed.id === 'nueva') { if (!vacia) e.notas.push({ id: uid(), t: new Date().toISOString(), html: html, texto: texto, ref: ref || undefined }); }
    else {
      var n = e.notas.filter(function (x) { return x.id === ed.id; })[0];
      if (n && vacia) e.notas = e.notas.filter(function (x) { return x !== n; });
      else if (n) { n.html = html; n.texto = texto; if (ref) n.ref = ref; else delete n.ref; n.ed = new Date().toISOString(); }
    }
    ui.notaEdit = null;
    var d = $('dialog.mh[open]'); if (d) d.cerrar();
    guardar(); pintar();
  }
  /* La nota se escribe en la ventana: barra de formato fija arriba, el texto
     desplaza adentro. Lo escrito se guarda como borrador a cada tecla: cerrar
     sin guardar no lo pierde. */
  var FORMATOS = [['bold', 'B', 'Negrita (Ctrl+B)'], ['italic', 'I', 'Cursiva (Ctrl+I)'], ['underline', 'U', 'Subrayado (Ctrl+U)'],
    ['insertUnorderedList', '•', 'Viñetas'], ['insertOrderedList', '1.', 'Lista numerada']];
  function abrirEditor(c, eid, id, borrador, ev) {
    var e = dato(c, eid); if (!e) return;
    ui.notaEdit = { e: eid, id: id, borrador: borrador };
    var b = borrador;
    var d = ventana('#B4553E', ev,
      '<p class="mh__eti"><i></i>' + (id === 'nueva' ? 'Nueva nota' : 'Editar la nota') + ' · ' + etiqueta(c, e) + '</p>' +
      '<h2 class="mh__t mh__t--chico" id="mh-t">' + esc(e.titulo || 'Sin título') + '</h2>' +
      '<div class="rt">' +
        '<div class="rt__barra" role="toolbar" aria-label="Formato">' + FORMATOS.map(function (f) {
          return '<button type="button" class="rt__btn rt__btn--' + f[0] + '" data-accion="fmt" data-cmd="' + f[0] + '" title="' + f[2] + '" aria-label="' + f[2] + '">' + f[1] + '</button>';
        }).join('') + '</div>' +
        '<div class="rt__campo desplaza" contenteditable="true" data-rt role="textbox" aria-multiline="true" aria-label="Texto de la nota" data-vacio="Por qué este peso, qué te hace dudar, qué leíste…">' + limpiarHtml(b.html) + '</div>' +
      '</div>' +
      (b.conRef ? '<div class="nota__refcampos">' +
          '<input data-borrador="cita" value="' + esc(b.cita) + '" placeholder="Referencia: autor (año), obra, página" aria-label="Referencia">' +
          '<input data-borrador="url" inputmode="url" value="' + esc(b.url) + '" placeholder="Enlace (opcional): https://…" aria-label="Enlace"></div>' :
        '<button type="button" class="nota__conref" data-accion="notaConRef">+ Referencia</button>') +
      '<div class="nota__acc">' +
        '<button type="button" class="btn btn--chico btn--peligro nota__borrar" data-accion="notaBorrar">' + icono('papelera') + 'Borrar</button>' +
        '<span class="nota__atajo">Ctrl+Enter guarda</span>' +
        '<button type="button" class="btn btn--chico" data-accion="notaCancelar">Cancelar</button>' +
        '<button type="button" class="btn btn--chico btn--rubrica" data-accion="notaGuardar">Guardar</button></div>');
    d.classList.add('mh--nota');
    d.addEventListener('close', function () { if (ui.vista === 'taller') pintar(); }); // la ficha se entera del borrador («Seguir la nota»)
    // los botones de formato no se llevan el foco (ni la selección) del texto
    $$('.rt__btn', d).forEach(function (x) { x.addEventListener('mousedown', function (m) { m.preventDefault(); }); });
    var campo = $('.rt__campo', d);
    var vacio = function () { campo.classList.toggle('rt__campo--vacio', !campo.textContent.trim() && !campo.querySelector('li')); };
    campo.addEventListener('input', function () { ui.notaEdit.borrador.html = campo.innerHTML; vacio(); marcarFormatos(d); });
    document.addEventListener('selectionchange', function sel() { if (!d.isConnected) return document.removeEventListener('selectionchange', sel); marcarFormatos(d); });
    vacio();
    vigilarDesborde(campo);
    campo.focus();
    var r = document.createRange(); r.selectNodeContents(campo); r.collapse(false);
    var sl = window.getSelection(); sl.removeAllRanges(); sl.addRange(r);
  }
  /* Borrar una nota guardada siempre se confirma (encima de su ventana). */
  function confirmarBorrarNota(si) {
    pedir({ titulo: '¿Borrar esta nota?', texto: 'Se puede deshacer con Ctrl+Z mientras esta pestaña siga abierta.', aceptar: 'Borrar nota', peligro: true }, si);
  }
  /* Caso nuevo: en blanco o desde una plantilla, cada una con una línea de qué trata. */
  function dialogoNuevo() {
    var primera = function (t) { var m = String(t || '').match(/^.*?[.:?!](\s|$)/); return (m ? m[0] : String(t || '')).trim(); };
    pedir({
      titulo: 'Caso nuevo',
      texto: 'En blanco, o desde una plantilla: las abiertas vienen en neutral, para que la herramienta no elija por vos.',
      cuerpo: '<ol class="vers nuevos desplaza">' +
        '<li><button type="submit" class="vers__b" value="vacio"><span class="nuevo__t">Caso en blanco</span><span>Dos hipótesis y ningún dato: lo armás vos.</span><b>Crear</b></button></li>' +
        CASOS.plantillas.map(function (pl, i) {
          return '<li><button type="submit" class="vers__b" value="plantilla:' + i + '"><span class="nuevo__t">' + esc(pl.titulo) + '</span><span>' + esc(primera(pl.desc)) + '</span><b>Crear</b></button></li>';
        }).join('') + '</ol>',
      cerrar: 'Cancelar'
    }, function (v) {
      var n;
      if (v === 'vacio') n = desdePlantilla(CASOS.vacio());
      else if (/^plantilla:\d+$/.test(v)) { var pl = CASOS.plantillas[+v.split(':')[1]]; n = desdePlantilla(pl); n.plantilla = pl.id; }
      if (!n) return;
      estado.casos.push(n); estado.actual = n.id; ui.sel = null; ui.pagina = null; ui.paso = 0; ui.tab = 'ev';
      guardar(); pintar(); desplazar(0, true);
    });
    vigilarDesborde($('dialog[open] .nuevos'));
  }

  function marcarFormatos(d) {
    $$('.rt__btn', d).forEach(function (x) {
      var on = false; try { on = document.queryCommandState(x.dataset.cmd); } catch (er) {}
      x.classList.toggle('on', on); x.setAttribute('aria-pressed', on);
    });
  }
  /* Leer una nota entera: en la ventana, con su referencia y sus acciones. */
  function verNota(c, eid, id, ev) {
    var e = dato(c, eid), n = e && (e.notas || []).filter(function (x) { return x.id === id; })[0];
    if (!n) return;
    var d = ventana('#B4553E', ev,
      '<p class="mh__eti"><i></i>Nota · ' + etiqueta(c, e) + '</p>' +
      '<h2 class="mh__t mh__t--chico" id="mh-t">' + esc(e.titulo || 'Sin título') + '</h2>' +
      '<p class="nota__fecha"><time datetime="' + esc(n.t) + '">' + fechaNota(n.t) + '</time>' + (n.ed ? ' · editada el ' + fechaNota(n.ed) : '') + '</p>' +
      '<div class="nota__cuerpo desplaza">' + cuerpoNota(n) + '</div>' + refHtml(n.ref) +
      '<div class="nota__acc" data-e="' + e.id + '" data-nota="' + n.id + '">' +
        '<button type="button" class="btn btn--chico btn--peligro nota__borrar" data-accion="notaQuitar">' + icono('papelera') + 'Borrar</button>' +
        '<button type="button" class="btn btn--chico btn--rubrica" data-accion="notaEditar">' + icono('lapiz') + 'Editar</button></div>');
    d.classList.add('mh--leer');
    vigilarDesborde($('.nota__cuerpo', d));
  }

  /* Un área que desplaza avisa que hay más abajo: se desvanece hasta llegar al final. */
  function vigilarDesborde(el) {
    if (!el) return;
    var f = function () { el.classList.toggle('mas-abajo', el.scrollTop + el.clientHeight < el.scrollHeight - 2); };
    el.addEventListener('scroll', f); el.addEventListener('input', f);
    requestAnimationFrame(f);
  }

  function fuerzaHtml(c, it, corta) {
    if (it.favorece < 0) return corta ? '<span class="fz fz--nula">×1</span>' :
      '<span class="fz fz--nula">No discrimina</span> <span class="fz__d">todas las hipótesis lo esperan igual</span>';
    var hf = c.hipotesis[it.favorece], hd = c.hipotesis[it.desfavorece];
    var cls = 'fz fz--' + it.fuerza.nombre.toLowerCase().replace(' ', '-');
    if (corta) return '<span class="' + cls + '" style="--c:' + hf.color + '" title="Favorece a ' + esc(hf.nombre) + ' ' + factorTxt(it.factor) + '">' + factorTxt(it.factor) + '</span>';
    return 'Favorece a <b style="color:' + hf.color + '">' + esc(hf.nombre) + '</b> frente a <b style="color:' + hd.color + '">' + esc(hd.nombre) + '</b> ' +
      '<span class="fz">' + factorTxt(it.factor) + '</span> <span class="' + cls + '">' + it.fuerza.nombre + '</span>';
  }

  /* Actualiza todo lo derivado sin tocar los campos. */
  function refrescar() {
    var c = caso(), r = Bayes.calcular(c), sell = oculto(c);

    $$('[data-aux] [data-auxefecto]').forEach(function (el) {
      var hid = el.closest('[data-h]').dataset.h, i = c.hipotesis.findIndex(function (h) { return h.id === hid; });
      if (sell || i < 0) { el.textContent = ''; return; }
      var sinA = Bayes.calcular(c, { sinAux: el.closest('[data-aux]').dataset.aux });
      el.innerHTML = efectoHtml(sinA.post[i].p, r.post[i].p, c.hipotesis[i].color, 'sin ella → con ella');
    });
    // Lo declarado no suma 100 %: se dice la cuenta, en vez de que el «33 %» aparezca sin explicación
    var norma = $('[data-norma]');
    if (norma) {
      var decl = c.hipotesis.map(function (h) { return Bayes.valor(h.prior, 'credencia').p; });
      var suma = decl.reduce(function (s, x) { return s + x; }, 0), conPres = c.hipotesis.some(function (h) { return Bayes.presuncion(h) > 1; });
      var iguales = r.priors.every(function (x) { return Math.abs(x - r.priors[0]) < 0.0005; });
      norma.hidden = Math.abs(suma - 1) < 0.005 && !conPres;
      norma.innerHTML = 'Declaraste ' + decl.map(function (x) { return pct(x); }).join(' + ') + ' = <b>' + (suma * 100).toLocaleString('es', { maximumFractionDigits: 1 }) + ' %</b>' + (conPres ? ', más las presunciones activas' : '') +
        '. Como las hipótesis son excluyentes, la app las reparte en proporción para que sumen 100 %: ' +
        (iguales ? '<b>' + pct(r.priors[0]) + ' cada una</b>' : c.hipotesis.map(function (h, i) { return esc(h.nombre) + ' <b>' + pct(r.priors[i]) + '</b>'; }).join(', ')) +
        '. Cuenta la proporción entre ellas, no el número suelto. ' + queEs('priors');
    }
    var sinPres = null;
    $$('[data-h]').forEach(function (el) {
      var i = c.hipotesis.findIndex(function (h) { return h.id === el.dataset.h; });
      var p = $('[data-priornorm]', el);
      if (p && i >= 0) {
        p.textContent = 'prior ' + pct(r.priors[i]);
        p.title = 'Su parte entre las ' + c.hipotesis.length + ' hipótesis: lo declarado, repartido en proporción para que sumen 100 %.';
      }
      var fx = $('[data-presefecto]', el);
      if (fx && i >= 0) {
        if (sell) { fx.innerHTML = ''; return; }
        sinPres = sinPres || Bayes.calcular(c, { presunciones: false });
        var con = Bayes.calcular(c, { presunciones: c.hipotesis[i].id });
        fx.innerHTML = efectoHtml(sinPres.post[i].p, con.post[i].p, c.hipotesis[i].color, 'sin presunciones → con ésta');
      }
    });

    c.evidencia.forEach(function (e, k) {
      var it = r.items[k];
      var li = $('.li[data-id="' + e.id + '"]');
      if (li) {
        $('.li__calor', li).innerHTML = calor(c, e);
        $('[data-lifz]', li).innerHTML = sell ? '' : fuerzaHtml(c, it, true);
      }
      var mz = $('[data-mz="' + e.id + '"] [data-mzfz]');
      if (mz) mz.innerHTML = sell ? '' : fuerzaHtml(c, it, true);
      var f = $('[data-e="' + e.id + '"] [data-fuerza]');
      if (f) f.innerHTML = sell ? '<span class="oculto">fuerza sellada</span>' : fuerzaHtml(c, it);
    });

    var lz = $('[data-lienzo]');
    if (lz) lz.innerHTML = lienzoRed(c); // tintes y factores son derivados: sellar los oculta al instante
    var hero = $('[data-hero]');
    if (hero) hero.innerHTML = sell ? velo(c) : resultados(c, r);

    var mini = $('[data-mini]');
    if (mini) mini.innerHTML = sell ? '<span class="mini__sello">Σ</span><span class="mini__t">Resultado sellado</span>' :
      barraHero(r.post.map(function (x) { return x.p; }), c.hipotesis) +
      '<span class="mini__t" style="color:' + c.hipotesis[r.lider].color + '">' + esc(c.hipotesis[r.lider].nombre) + ' <b>' + pct(r.post[r.lider].p) + '</b></span>';
  }

  /* La altura real del encabezado (en móvil es otra): la barra mini se cuelga
     debajo de él y no encima de su línea. */
  function altoTop() { var t = $('.top'); return t ? t.offsetHeight : 64; }
  function medirTop() { document.documentElement.style.setProperty('--alto-top', altoTop() + 'px'); }
  window.addEventListener('resize', medirTop);
  // el encabezado cambia de alto cuando cargan las fuentes o se parte en dos renglones
  if (window.ResizeObserver) new ResizeObserver(medirTop).observe($('.top'));
  if (document.fonts) document.fonts.ready.then(medirTop);
  medirTop();

  function mostrarMini(on) {
    var m = $('[data-mini]'); if (!m) return;
    m.classList.toggle('on', on);
    document.documentElement.classList.toggle('con-mini', on); // el encabezado pierde su línea: un solo bloque
  }

  /* La barra mini aparece cuando el resultado grande sale de la pantalla.
     Vive fuera de la vista (no se rehace al repintar), así no se re-anima. */
  var observador;
  function vigilarHero() {
    if (observador) observador.disconnect();
    var hero = $('[data-hero]'), mini = $('[data-mini]');
    if (!hero || !mini || !window.IntersectionObserver) return;
    observador = new IntersectionObserver(function (es) {
      mostrarMini(!es[0].isIntersecting && es[0].boundingClientRect.top < 0);
    }, { rootMargin: '-' + altoTop() + 'px 0px 0px 0px' });
    observador.observe(hero);
    mini.onclick = function () { desplazar(hero, false, -altoTop() - 16); };
  }

  /* ── Recorrido de bienvenida ───────────────────────────────────────
     Una tarjeta fija abajo que señala la parte real de la interfaz en cada
     paso. Sale sola la primera vez (no si se llega por un enlace profundo:
     quien viene de otro sitio va a un dato preciso) y se reabre desde el pie. */
  var GUIA = [
    { sel: '.barra__caso', t: 'Un caso, una pregunta', x: 'Cada caso pesa hipótesis rivales. Elegí uno de la lista o empezá desde una plantilla: las abiertas vienen en neutral, para que la herramienta no elija por vos.' },
    { sel: '[data-hero]', t: 'El resultado', x: 'La probabilidad de cada hipótesis después de la evidencia. Tocá un tramo para ver qué datos la sostienen; debajo, la trayectoria, la sensibilidad al prior y la influencia de cada dato.' },
    { sel: '.subtabs--main', t: 'Hipótesis y evidencia', x: 'Las hipótesis llevan su prior. Cada dato, para cada hipótesis: si fuera verdadera, ¿cuánto esperarías encontrarlo?' },
    { sel: '.md__det, .mz', t: 'Cada peso, justificado', x: 'Las notas dicen por qué pesaste así, con su fecha y, si querés, su referencia. Con el teclado: ← → recorren los datos y, en una fila de niveles, las flechas eligen el nivel. Ficha, matriz o diagrama, según convenga.' },
    { sel: '.interruptor', t: 'Sellar y revelar', x: 'Sellado, la app oculta todo lo derivado mientras pesás: así no ajustás los insumos mirando adónde va el total. La Revelación lo descubre de una vez, después de declarar tu intuición.' },
    { sel: '[data-nav=enciclopedia]', t: 'Para seguir', x: 'La enciclopedia explica el método, las escalas y las fuentes. Ctrl+Z deshace; el ícono de compartir da el resultado como imagen o informe PDF, y el menú ⋯ guarda versiones y copia el enlace del caso.' }
  ];
  var guia = null, CLAVE_GUIA = 'statera.recorrido';

  function abrirGuia() {
    guia = 0; ui.tab = 'ev';
    if (ui.vista !== 'taller') location.hash = '#taller'; else pintar();
    pintarGuia();
  }
  function cerrarGuia() {
    guia = null;
    try { localStorage.setItem(CLAVE_GUIA, '1'); } catch (e) {}
    pintarGuia();
  }
  function marcarGuia() {
    $$('.guia-foco').forEach(function (el) { el.classList.remove('guia-foco'); });
    var el = guia != null && $(GUIA[guia].sel);
    if (el) el.classList.add('guia-foco');
    return el;
  }
  function pintarGuia() {
    var g = $('.guia'), el = marcarGuia();
    if (guia == null) { if (g) g.remove(); return; }
    if (!g) {
      g = document.createElement('aside');
      g.className = 'guia'; g.setAttribute('role', 'dialog'); g.setAttribute('aria-labelledby', 'guia-t');
      document.body.appendChild(g);
    }
    var p = GUIA[guia], ultimo = guia === GUIA.length - 1;
    g.innerHTML = '<p class="guia__eti">Recorrido <small>' + (guia + 1) + ' / ' + GUIA.length + '</small></p>' +
      '<h2 class="guia__t" id="guia-t">' + p.t + '</h2><p class="guia__d">' + p.x + '</p>' +
      '<div class="guia__acc">' + (ultimo ? '' : '<button type="button" class="btn btn--chico guia__saltar" data-accion="guia" data-g="fin">Saltar</button>') +
        (guia ? '<button type="button" class="btn" data-accion="guia" data-g="-1">‹ Anterior</button>' : '') +
        '<button type="button" class="btn btn--rubrica" data-accion="guia" data-g="' + (ultimo ? 'fin' : '1') + '">' + (ultimo ? 'Terminar' : 'Siguiente ›') + '</button></div>';
    $('.btn--rubrica', g).focus({ preventScroll: true });
    // lo señalado, arriba y lejos de la tarjeta; el encabezado no se baja
    if (el && !el.closest('.top')) {
      // la barra mini aparece al bajar: se descuenta, para que no tape el borde de lo señalado
      var mini = el.getBoundingClientRect().top > 0 && el !== $('[data-hero]') ? ($('[data-mini]').offsetHeight || 0) : 0;
      desplazar(el, false, -(altoTop() + mini + 20));
    }
    else if (el) desplazar(0);
  }

  /* ── Vista: Revelación ──────────────────────────────────────────── */

  /* Cuatro pasos: priors, revisión de lo pesado, intuición y revelación.
     Los datos se pesan en el taller (sellado oculta lo derivado); acá sólo se
     repasan, para no recorrer decenas de pantallas que ya se respondieron. */
  var PASOS = ['Priors', 'Revisión', 'Intuición', 'Revelación'];
  function pasosDe() { return PASOS.length; }

  function pintarRevelacion() {
    var c = caso(), v = $('#v-revelacion');
    var total = pasosDe(c);
    if (ui.paso >= total) ui.paso = total - 1;
    if (ui.paso === total - 1 && !c.revelado) ui.paso = total - 2;

    var ant = ui.paso - 1, sig = ui.paso + 1;
    var sigOk = sig < total && (sig < total - 1 || c.revelado);
    var cuerpo = [pasoPriors, pasoRevision, pasoIntuicion, pasoRevelado][ui.paso](c);

    v.innerHTML = '' +
      '<div class="rev">' +
        '<header class="rev__cab">' +
          '<p class="rev__caso">' + esc(c.titulo) + ' <a href="#taller" class="rev__cambiar">cambiar caso</a></p>' +
          '<nav class="rev__pag" aria-label="Pasos">' +
            '<button type="button" class="ico" data-accion="irPaso" data-i="' + ant + '"' + (ant < 0 ? ' disabled' : '') + ' aria-label="Paso anterior">‹</button>' +
            '<p class="rev__pag-t">' + PASOS[ui.paso] + '<small>' + (ui.paso + 1) + ' / ' + total + '</small></p>' +
            '<button type="button" class="ico" data-accion="irPaso" data-i="' + sig + '"' + (sigOk ? '' : ' disabled') + ' aria-label="Paso siguiente">›</button>' +
          '</nav>' +
          '<div class="rev__barra" aria-hidden="true"><span style="width:' + ((ui.paso + 1) / total * 100) + '%"></span></div>' +
        '</header>' +
        '<div class="rev__cuerpo">' + cuerpo + '</div>' +
      '</div>';

    if (ui.recienRevelado) animarRevelacion();
  }

  function navRev(atras, adelante, etAdelante, etAtras) {
    return '<nav class="rev__nav">' +
      (atras ? '<button type="button" class="btn" data-accion="pasoAtras">← ' + (etAtras || 'Anterior') + '</button>' : '<span></span>') +
      (adelante ? '<button type="button" class="btn btn--rubrica" data-accion="pasoAdelante">' + (etAdelante || 'Siguiente →') + '</button>' : '') +
    '</nav>';
  }

  function pasoPriors(c) {
    var aviso = c.revelado ?
      '<div class="aviso">Este caso ya fue revelado el ' + fecha(c.revelado.t) + '. <button type="button" class="btn btn--chico" data-accion="resellar">Sellar de nuevo y repetir</button></div>' :
      '';
    return aviso +
      '<h1 class="rev__h">Antes de mirar el resultado</h1>' +
      '<p class="rev__lead">Mientras el caso está sellado, el taller oculta todo número derivado: pesás cada dato sin ver adónde va el total. Acá fijás los priors, repasás lo que pesaste y el resultado se descubre de una vez. Lo que cambies después queda registrado.</p>' +
      '<p class="rev__guia">Los priors: dado sólo el conocimiento de fondo, ¿qué tan probable es cada hipótesis? No importa que sumen 100 %: cuenta la proporción.</p>' +
      '<div class="rev__hips">' + c.hipotesis.map(function (h) {
        return '<div class="rev__hip" data-h="' + h.id + '" style="--c:' + h.color + '"><h3><i></i>' + esc(h.nombre) + '</h3>' +
          (h.desc ? '<p>' + esc(h.desc) + '</p>' : '') + selector('credencia', h.prior, 'prior:' + h.id, h.color, true) +
          (Bayes.presuncion(h) > 1 ? '<p class="rev__pres">Con su presunción activa: ×' + Bayes.presuncion(h) + ' sobre este prior.</p>' : '') + '</div>';
      }).join('') + '</div>' +
      (c.evidencia.length ? navRev(false, true, 'Revisar la evidencia →') :
        '<p class="vacio">Este caso no tiene datos todavía. Agregalos en el <a href="#taller">taller</a>.</p>');
  }

  var POR_REV = 10;

  function pasoRevision(c) {
    var n = c.evidencia.length;
    var sinNota = c.evidencia.filter(function (e) { return !conNotas(e) && c.hipotesis.some(function (h) { return e.lik && e.lik[h.id]; }); }).length;
    // dos cosas distintas: no haberlo pesado todavía, y haberlo pesado igual para todas
    var sinPesar = function (e) { return c.hipotesis.every(function (h) { return !(e.lik && e.lik[h.id]); }); };
    var nSinPesar = c.evidencia.filter(sinPesar).length;
    var planos = c.evidencia.filter(function (e) { return esPlano(c, e) && !sinPesar(e); }).length;
    var paginas = Math.max(1, Math.ceil(n / POR_REV));
    ui.revPag = Math.min(Math.max(0, ui.revPag || 0), paginas - 1);
    var desde = ui.revPag * POR_REV;

    var filas = c.evidencia.slice(desde, desde + POR_REV).map(function (e, i) {
      var k = desde + i, dep = ESCALAS.nivel('dependencia', e.dep || 'ind');
      var ks = c.hipotesis.map(function (h) { return nivelTxt(e.lik && e.lik[h.id], 'expectativa'); });
      var vacio = sinPesar(e), plano = esPlano(c, e) && !vacio;
      return '<div class="rv">' +
        '<div class="rv__cab"><span class="rv__n">E' + (k + 1) + '</span><p class="rv__t">' + esc(e.titulo || 'Sin título') + '</p>' +
          '<button type="button" class="rv__editar" data-accion="editarDato" data-id="' + e.id + '" aria-label="Editar E' + (k + 1) + ' en el taller">' + icono('lapiz') + 'Editar</button></div>' +
        '<ul class="rv__pesos">' + c.hipotesis.map(function (h, j) {
          var xr = Bayes.auxDe(e, h);
          return '<li class="rv__p" style="--c:' + h.color + '"><span class="rv__h"><i></i>' + esc(h.nombre) + '</span>' +
            '<b' + (vacio ? ' class="rv__vacio"' : '') + '>' + (vacio ? 'sin pesar' : esc(ks[j])) + '</b>' +
            (xr ? '<small>con «' + esc(xr.a.nombre || 'auxiliar') + '»: ' + esc(nivelTxt(xr.lik, 'expectativa')) + '</small>' : '') + '</li>';
        }).join('') + '</ul>' +
          '<div class="rv__marcas">' +
            (raizDe(c, e) ? '<span class="rv__m">condicionado a ' + etiqueta(c, raizDe(c, e)) + '</span>' : dep.k !== 'ind' ? '<span class="rv__m">' + esc(dep.nombre) + '</span>' : '') +
            (e.cert && e.cert !== 'cierto' ? '<span class="rv__m">certeza: ' + esc(certTxt(e).toLowerCase()) + '</span>' : '') +
            (plano ? '<span class="rv__m" title="Lo pesaste igual para todas: su factor es 1 y no mueve el resultado">no discrimina</span>' : '') +
            (!vacio && !conNotas(e) ? '<span class="rv__m rv__m--aviso" title="Lo pesaste, pero sin dejar escrito por qué">sin nota</span>' : '') +
            (conNotas(e) ? '<span class="rv__m">' + e.notas.length + (e.notas.length > 1 ? ' notas' : ' nota') + '</span>' : '') +
          '</div>' +
      '</div>';
    }).join('');

    var pager = paginas > 1 ? '<div class="rev__pag rev__pag--chico">' +
      '<button type="button" class="ico" data-accion="revPag" data-p="' + (ui.revPag - 1) + '"' + (ui.revPag ? '' : ' disabled') + ' aria-label="Página anterior">‹</button>' +
      '<p class="rev__pag-t">E' + (desde + 1) + '–E' + Math.min(n, desde + POR_REV) + '<small>' + (ui.revPag + 1) + ' / ' + paginas + '</small></p>' +
      '<button type="button" class="ico" data-accion="revPag" data-p="' + (ui.revPag + 1) + '"' + (ui.revPag < paginas - 1 ? '' : ' disabled') + ' aria-label="Página siguiente">›</button></div>' : '';

    return '<h1 class="rev__h">Cómo pesaste la evidencia</h1>' +
      '<p class="rev__lead">Un repaso antes de revelar. Si algo no te convence, editalo en el taller: el resultado sigue sellado.</p>' +
      '<p class="rv__resumen"><b>' + n + '</b> datos' +
        (nSinPesar ? ' · <b>' + nSinPesar + '</b> sin pesar todavía' : '') +
        (planos ? ' · <b>' + planos + '</b> no ' + (planos > 1 ? 'discriminan' : 'discrimina') + ' (pesados igual para todas)' : '') +
        (sinNota ? ' · <b>' + sinNota + '</b> ' + (sinNota > 1 ? 'pesados' : 'pesado') + ' sin nota' : '') + '</p>' +
      pager + '<div class="rvs">' + filas + '</div>' +
      navRev(true, true, 'Declarar intuición →', 'Priors');
  }

  function pasoIntuicion(c) {
    var it = c.intuicion || {};
    return '<h1 class="rev__h">Antes de revelar: tu intuición</h1>' +
      '<p class="rev__lead">Declarala ahora, antes de ver el número. Después vas a poder comparar lo que el cálculo dice con lo que esperabas, y la diferencia es información sobre tu propio juicio.</p>' +
      '<div class="intu">' +
        '<p class="rev__guia">¿Cuál creés que va a resultar la más probable?</p>' +
        '<div class="intu__hips">' + c.hipotesis.map(function (h) {
          return '<button type="button" class="intu__h' + (it.h === h.id ? ' on' : '') + '" style="--c:' + h.color + '" data-accion="intuH" data-id="' + h.id + '"><i></i>' + esc(h.nombre) + '</button>';
        }).join('') + '</div>' +
        '<p class="rev__guia">¿Con cuánta probabilidad?</p>' +
        selector('credencia', it.n ? { n: it.n } : null, 'intu', it.h ? hip(c, it.h).color : '#B4553E', true) +
      '</div>' +
      '<div class="revelar">' +
        '<button type="button" class="revelar__btn" data-accion="revelar"' + (it.h ? '' : ' disabled') + '>' +
          '<span class="sello sello--grande" aria-hidden="true"><span>Σ</span></span><span class="revelar__t">Revelar</span></button>' +
        (it.h ? '' : '<p class="res__nota">Elegí una hipótesis para poder revelar.</p>') +
      '</div>' + navRev(true, false, null, 'Revisión');
  }

  function pasoRevelado(c) {
    if (!c.revelado) return pasoIntuicion(c);
    var r = Bayes.calcular(c), H = c.hipotesis, it = c.intuicion || {};
    var ih = H.findIndex(function (h) { return h.id === it.h; });
    var cmp = '';
    if (ih >= 0) {
      var esperado = ESCALAS.nivel('credencia', it.n || 'c5');
      var acerto = ih === r.lider;
      var real = r.post[ih].p;
      cmp = '<div class="cmp"><h3 class="res__t">Tu intuición</h3><p>Esperabas <b style="color:' + H[ih].color + '">' + esc(H[ih].nombre) + '</b> como <b>' + esc(esperado.nombre) + '</b> (≈ ' + pct(esperado.p) + '). ' +
        'Resultó ' + pct(real) + ' (<i>' + esc(ESCALAS.leer(real).nombre.toLowerCase()) + '</i>)' +
        (acerto ? ', y es la más probable.' : '; la más probable es <b style="color:' + H[r.lider].color + '">' + esc(H[r.lider].nombre) + '</b>.') + '</p>' +
        '<p class="res__nota">' + (Math.abs(real - esperado.p) < 0.1 ? 'Tu intuición y tu evaluación dato por dato coinciden.' :
          'La diferencia entre intuición y cálculo vale como pregunta: ¿qué sabía tu intuición que no cargaste como dato, o qué pesó en ella que no resistiría la nota?') + '</p></div>';
    }
    return '<div class="revelado">' +
      '<h1 class="rev__h">Revelación</h1>' +
      '<p class="rev__lead">' + esc(c.titulo) + '. ' + c.evidencia.length + ' datos, pesados uno por uno sin ver el total.</p>' +
      '<section class="hero hero--rev">' + resultados(c, r) + '</section>' +
      '<div class="revelado__grid">' + cmp +
      '<div class="cmp"><h3 class="res__t">Ahora</h3><p>Volvé al <a href="#taller">taller</a> para revisar. Cualquier ajuste queda en la bitácora del caso, con fecha.</p>' +
      '<button type="button" class="btn" data-accion="resellar">Sellar de nuevo y repetir</button></div>' + calibracion(c) + '</div></div>';
  }

  /* Intuición (x) contra cálculo (y), una marca por caso revelado. Sobre la
     diagonal, coinciden; debajo, la intuición iba más segura que los pesos. */
  function calibracion(c) {
    if (!calib.length) return '';
    var n = calib.length, W = 200, P = 22, X = function (p) { return P + p * (W - 2 * P); }, Y = function (p) { return W - P - p * (W - 2 * P); };
    var sesgo = calib.reduce(function (a, x) { return a + x.esp - x.real; }, 0) / n;
    var desvio = calib.reduce(function (a, x) { return a + Math.abs(x.esp - x.real); }, 0) / n;
    var aciertos = calib.filter(function (x) { return x.acerto; }).length;
    var pp = function (d) { return Math.round(Math.abs(d) * 100) + ' pp'; };
    var puntos = calib.map(function (x) {
      var mio = x.caso === c.id;
      return '<circle cx="' + X(x.esp).toFixed(1) + '" cy="' + Y(x.real).toFixed(1) + '" r="' + (mio ? 6 : 4.5) + '" fill="' + x.color + '"' + (mio ? ' class="cal__mio"' : '') + '><title>' + esc(x.titulo + ' · ' + x.hip + ': esperabas ' + pct(x.esp) + ', resultó ' + pct(x.real)) + '</title></circle>';
    }).join('');
    var svg = '<svg class="cal__svg" viewBox="0 0 ' + W + ' ' + W + '" role="img" aria-label="Intuición contra cálculo en ' + n + (n > 1 ? ' casos' : ' caso') + '">' +
      '<rect x="' + P + '" y="' + P + '" width="' + (W - 2 * P) + '" height="' + (W - 2 * P) + '" class="cal__marco"/>' +
      '<line x1="' + X(0) + '" y1="' + Y(0) + '" x2="' + X(1) + '" y2="' + Y(1) + '" class="cal__diag"/>' +
      '<text x="' + (W / 2) + '" y="' + (W - 5) + '" class="cal__eje">tu intuición →</text>' +
      '<text x="' + 9 + '" y="' + (W / 2) + '" class="cal__eje" transform="rotate(-90 9 ' + (W / 2) + ')">el cálculo →</text>' +
      puntos + '</svg>';
    var dice = Math.abs(sesgo) < 0.05 ? 'En promedio, tu intuición y tus pesos dicen lo mismo.' :
      sesgo > 0 ? 'Tu intuición va, en promedio, ' + pp(sesgo) + ' más segura que lo que tus pesos sostienen: los puntos quedan bajo la diagonal.' :
        'Tu intuición va, en promedio, ' + pp(sesgo) + ' más cauta que tus pesos: los puntos quedan sobre la diagonal.';
    return '<div class="cmp cal"><h3 class="res__t">Tu calibración ' + queEs('calibracion') + '</h3>' +
      '<div class="cal__cuerpo">' + svg + '<div>' +
        '<p><b>' + n + '</b> ' + (n > 1 ? 'casos revelados' : 'caso revelado') + '. La que esperabas resultó la más probable en <b>' + aciertos + ' de ' + n + '</b>; la distancia media entre lo que esperabas y lo que dio es de <b>' + pp(desvio) + '</b>.</p>' +
        '<p>' + dice + '</p>' +
        '<p class="res__nota">' + (n < 5 ? 'Con tan pocos casos dice poco: es una tendencia a mirar, no un veredicto. ' : '') + 'Cuenta la primera revelación de cada caso; resellar no la reemplaza.</p>' +
      '</div></div></div>';
  }

  function animarRevelacion() {
    ui.recienRevelado = false;
    var v = $('#v-revelacion');
    v.classList.add('revelando');
    $$('[data-contar]', v).forEach(function (el) {
      var fin = +el.dataset.contar, t0 = performance.now(), dur = 1600;
      (function paso(t) {
        var x = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - x, 3);
        var f = el.closest('.dist-g') ? pctGrande : pct;
        el.innerHTML = f(fin * e);
        if (x < 1) requestAnimationFrame(paso); else el.innerHTML = f(fin);
      })(t0);
    });
    setTimeout(function () { v.classList.remove('revelando'); }, 2600);
  }

  /* ── Vista: Enciclopedia ────────────────────────────────────────── */

  function todasEntradas() {
    var out = [];
    ENCICLOPEDIA.forEach(function (s) { s.entradas.forEach(function (e) { out.push({ s: s, e: e }); }); });
    return out;
  }

  function pintarEnciclopedia() {
    var v = $('#v-enciclopedia');
    var todas = todasEntradas();
    var actual = todas.filter(function (x) { return x.e.id === ui.encId; })[0] || todas[0];
    var idx = todas.indexOf(actual);

    v.innerHTML = '' +
      '<div class="enc">' +
        '<aside class="enc__indice" data-lenis-prevent>' +
          '<input type="search" class="enc__buscar" placeholder="Buscar en la enciclopedia" value="' + esc(ui.encQ) + '" data-accion="buscar" aria-label="Buscar">' +
          '<details class="enc__menu"' + (window.matchMedia('(min-width: 861px)').matches ? ' open' : '') + '><summary>Índice <small data-idx-t>' + esc(actual.e.titulo) + '</small></summary>' +
          '<nav data-indice>' + indice(actual.e.id) + '</nav></details>' +
        '</aside>' +
        '<article class="enc__art">' +
          '<p class="enc__seccion">' + esc(actual.s.titulo) + '</p>' +
          '<h1 class="enc__h">' + esc(actual.e.titulo) + '</h1>' +
          '<p class="enc__lema">' + esc(actual.e.lema) + '</p>' +
          '<div class="enc__cuerpo">' + actual.e.cuerpo + '</div>' +
          (actual.e.fuentes.length ? '<section class="enc__fuentes"><h2>Fuentes</h2><ul>' +
            actual.e.fuentes.map(function (k) { return '<li>' + esc(F[k]) + '</li>'; }).join('') + '</ul></section>' : '') +
          '<nav class="enc__nav">' +
            (idx > 0 ? '<a href="#enciclopedia/' + todas[idx - 1].e.id + '">← ' + esc(todas[idx - 1].e.titulo) + '</a>' : '<span></span>') +
            (idx < todas.length - 1 ? '<a href="#enciclopedia/' + todas[idx + 1].e.id + '">' + esc(todas[idx + 1].e.titulo) + ' →</a>' : '') +
          '</nav>' +
        '</article>' +
      '</div>';

    var esc_ = $('[data-escalas]', v); if (esc_) esc_.innerHTML = paginaEscalas();
    $$('[data-ejemplo]', v).forEach(function (f) { f.classList.add('ej'); f.innerHTML = ejemplo(f.dataset.ejemplo); actualizarEjemplo(f); });
    var fu = $('[data-fuentes]', v); if (fu) fu.innerHTML = paginaFuentes();
  }

  /* El índice se pagina por sección: una pestaña por sección, abierta en la
     de la entrada que se lee. Al buscar, las coincidencias de todas. */
  function indice(activo) {
    var norm = function (s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); };
    var nq = norm(ui.encQ.trim());
    var item = function (e) {
      return '<li><a href="#enciclopedia/' + e.id + '"' + (e.id === activo ? ' class="on" aria-current="page"' : '') + '>' + esc(e.titulo) + '</a></li>';
    };
    if (nq) {
      var res = ENCICLOPEDIA.map(function (s) {
        // primero las que lo tienen en el título, después en el lema, después en el texto
        var donde = function (e) {
          return norm(e.titulo).indexOf(nq) >= 0 ? 0 : norm(e.lema).indexOf(nq) >= 0 ? 1 : norm(e.cuerpo.replace(/<[^>]+>/g, ' ')).indexOf(nq) >= 0 ? 2 : -1;
        };
        var es = s.entradas.filter(function (e) { return donde(e) >= 0; })
          .sort(function (x, y) { return donde(x) - donde(y); });
        return es.length ? '<p class="enc__sec">' + esc(s.titulo) + '</p><ul>' + es.map(item).join('') + '</ul>' : '';
      }).join('');
      return res || '<p class="vacio">Nada coincide.</p>';
    }
    var deActivo = ENCICLOPEDIA.findIndex(function (s) { return s.entradas.some(function (e) { return e.id === activo; }); });
    var k = ui.encSec == null ? Math.max(0, deActivo) : ui.encSec;
    var n = ENCICLOPEDIA.length, ant = (k - 1 + n) % n, sig = (k + 1) % n;
    return '<div class="enc__pag">' +
        '<button type="button" class="ico" data-accion="encSec" data-i="' + ant + '" aria-label="Sección anterior: ' + esc(ENCICLOPEDIA[ant].titulo) + '" title="' + esc(ENCICLOPEDIA[ant].titulo) + '">‹</button>' +
        '<p class="enc__pag-t" aria-live="polite">' + esc(ENCICLOPEDIA[k].titulo) + '<small>' + (k + 1) + ' / ' + n + ' · ' + ENCICLOPEDIA[k].entradas.length + ' entradas</small></p>' +
        '<button type="button" class="ico" data-accion="encSec" data-i="' + sig + '" aria-label="Sección siguiente: ' + esc(ENCICLOPEDIA[sig].titulo) + '" title="' + esc(ENCICLOPEDIA[sig].titulo) + '">›</button>' +
      '</div>' +
      '<ul class="enc__lista">' + ENCICLOPEDIA[k].entradas.map(item).join('') + '</ul>';
  }

  /* Ejemplos para tocar dentro de las entradas: deslizadores y el resultado en
     vivo, sin guardar nada. La urna y el taxi usan los nombres y colores de sus
     plantillas; las urnas de Laplace son de «El testimonio». */
  function plantillaH(id) { return CASOS.plantillas.filter(function (x) { return x.id === id; })[0].hipotesis; }
  /* Cada control es una fila de fichas como las del taller: una por valor, con
     una barrita que crece con él. Las alternativas (qué dice el testigo, qué
     prior) son pestañas como las de la página. */
  function ejCtl(id, label, vals, val) {
    var n = vals.length;
    return '<div class="ej__ctl"><span>' + label + '</span><div class="sel__fichas ej__fichas" role="radiogroup" aria-label="' + esc(label) + '" data-ej="' + id + '" data-v="' + val + '">' +
      vals.map(function (x, i) {
        return '<button type="button" class="ficha' + (x === val ? ' on' : '') + '" role="radio" aria-checked="' + (x === val) + '" data-accion="ejFicha" data-v="' + x + '">' +
          '<span class="ficha__barra" style="height:' + Math.round(14 + 86 * (i + 1) / n) + '%"></span><span class="ficha__nombre">' + x + '</span></button>';
      }).join('') + '</div><output data-ejv="' + id + '"></output></div>';
  }
  function ejTabs(g, label, ops) {
    return '<div class="subtabs ej__modos"' + (g ? ' data-g="' + g + '"' : '') + ' role="tablist" aria-label="' + esc(label) + '">' + ops.map(function (o, i) {
      return '<button type="button" role="tab" class="' + (i ? '' : 'on') + '" aria-selected="' + !i + '" data-accion="ejModo" data-v="' + o[0] + '">' + o[1] + '</button>';
    }).join('') + '</div>';
  }
  var PCT = [5, 10, 20, 30, 40, 50, 60, 70, 80, 90, 95], ACIERTO = [50, 60, 70, 80, 90, 95, 99];
  function indices(a) { return a.map(function (x, i) { return i; }); }
  function ejemplo(k) {
    var cab = function (t, plantilla) {
      return '<div class="ej__cab"><p class="ej__t">Probalo · ' + t + '</p>' + (plantilla ? '<a class="btn btn--chico" href="#taller?plantilla=' + plantilla + '">Abrir en el taller</a>' : '') + '</div>';
    };
    if (k === 'urna') return cab('la urna', 'urna') +
      ejCtl('prior', 'Prior de U1', PCT, 50) + ejCtl('negras', 'Negras extraídas', [0, 1, 2, 3, 4, 5, 6], 2) + ejCtl('blancas', 'Blancas extraídas', [0, 1, 2, 3, 4, 5, 6], 0) +
      '<div data-ejres></div>';
    if (k === 'taxi') return cab('el taxi', 'taxi') +
      ejCtl('azules', 'Taxis azules', [5, 10, 15, 20, 30, 40, 50], 15) + ejCtl('acierto', 'Acierto del testigo', ACIERTO, 80) +
      '<div data-ejres></div>';
    if (k === 'laplace') return cab('las urnas de Laplace') +
      ejTabs(null, 'Qué dice el testigo', [['num', '«Salió la 79»'], ['color', '«Salió la blanca»']]) +
      ejCtl('acierto', 'Acierto del testigo', ACIERTO, 90) +
      '<div data-ejres></div>';
    if (k === 'swinburne') return cab('Swinburne (2003)') +
      ejCtl('t', 'Dios existe, P(T | k)', PCT, 50) + ejCtl('ct', 'Se encarnaría, P(c | T)', PCT, 50) +
      ejCtl('fc', 'Evidencia f si se encarnó', indices(EJL.fc), EJL.fc.indexOf(1 / 10)) +
      ejCtl('fn', 'Evidencia f si no', indices(EJL.fn), EJL.fn.indexOf(1 / 1000)) +
      '<div data-ejres></div>';
    if (k === 'mcgrew') return cab('McGrew y McGrew (2009)') +
      ejCtl('prior', 'Prior de la resurrección', [-60, -50, -45, -40, -35, -30, -20, -10, -5, -1], -40) + ejCtl('w', 'Las mujeres (W)', [0, 1, 2, 3, 4, 5, 6], 2) +
      ejCtl('d', 'Los discípulos (D)', [0, 5, 10, 15, 20, 25, 30, 35, 39, 42, 45], 39) + ejCtl('p', 'Pablo (P)', [0, 1, 2, 3, 4, 5, 6], 3) +
      '<div data-ejres></div>';
    if (k === 'maxdata') return cab('Christopoulos (2025)', 'resurreccion') +
      ejTabs('prior', 'Prior de la resurrección', [['esc', 'Escéptico'], ['teis', 'Desde el teísmo']]) +
      ejCtl('e2', 'Apariciones, si no resucitó', indices(EJL.fn), EJL.fn.indexOf(1 / 10000)) +
      ejCtl('e3', 'Conversiones, si no resucitó', indices(EJL.fn), EJL.fn.indexOf(1 / 1000)) +
      '<div class="ej__ctl"><span>Conversiones y apariciones</span>' + ejTabs('dep', 'Relación entre los datos', [['ind', 'Independientes'], ['parc', 'Dependientes']]) + '<output></output></div>' +
      '<div data-ejres></div>';
    return '';
  }
  // valores «1 en N» para los deslizadores de probabilidades chicas
  var EJL = {
    fc: [1 / 1000, 1 / 300, 1 / 100, 1 / 30, 1 / 10, 1 / 5, 1 / 3, 1 / 2],
    fn: [1 / 1e6, 1 / 1e5, 1 / 3e4, 1 / 1e4, 1 / 3000, 1 / 1000, 1 / 300, 1 / 100, 1 / 30, 1 / 10]
  };
  function sup(n) { return String(n).replace(/[-0-9]/g, function (d) { return '⁻⁰¹²³⁴⁵⁶⁷⁸⁹'['-0123456789'.indexOf(d)]; }); }
  function unoEn(x) { return x >= 0.2 ? pct(x) : '1 en ' + Math.round(1 / x).toLocaleString('es'); }
  // una probabilidad dada por sus razones en log10, legible aunque sea ínfima
  function probL(L) {
    if (L < -2.9) return '1 en ' + (-L <= 6 ? Math.round(1 + Math.pow(10, -L)).toLocaleString('es') : '10<sup>' + Math.round(-L) + '</sup>');
    return esc(pct(1 / (1 + Math.pow(10, -L))));
  }
  function ejLeyenda(H, post) {
    return '<p class="ej__ley">' + H.map(function (h, i) { return '<span style="--c:' + h.color + '"><i></i>' + esc(h.nombre) + ' <b>' + pct(post[i]) + '</b></span>'; }).join('') + '</p>' +
      barraApilada(post, H);
  }
  function actualizarEjemplo(fig) {
    var v = function (id) { var i = $('[data-ej="' + id + '"]', fig); return i ? +i.dataset.v : null; };
    var out = function (id, t) { var o = $('[data-ejv="' + id + '"]', fig); if (o) o.textContent = t; };
    var res = $('[data-ejres]', fig), k = fig.dataset.ejemplo, H, post, txt;
    if (k === 'urna') {
      var p = v('prior') / 100, n = v('negras'), m = v('blancas');
      out('prior', v('prior') + ' %'); out('negras', n); out('blancas', m);
      var a = p * Math.pow(1 / 3, n) * Math.pow(2 / 3, m), b = (1 - p) * Math.pow(2 / 3, n) * Math.pow(1 / 3, m);
      H = plantillaH('urna'); post = [a / (a + b), b / (a + b)];
      var d = n - m, quien = d > 0 ? H[1] : H[0];
      txt = 'Cada negra es el doble de esperable con U2 que con U1; cada blanca, al revés. ' +
        (d === 0 ? 'Con tantas negras como blancas, los datos se cancelan y queda el prior.' :
          'Lo que cuenta es la diferencia: ' + Math.abs(d) + ' de más, factor de Bayes ' + Math.pow(2, Math.abs(d)) + ' a favor de «' + esc(quien.nombre) + '». ') +
        (d === 0 ? '' : 'El orden de las extracciones no importa.');
    } else if (k === 'taxi') {
      var bz = v('azules') / 100, r = v('acierto') / 100;
      out('azules', v('azules') + ' %'); out('acierto', v('acierto') + ' %');
      H = plantillaH('taxi');
      var pa = bz * r / (bz * r + (1 - bz) * (1 - r)); post = [pa, 1 - pa];
      // cien taxis: los que el testigo llamaría «azul», llenos
      var A = Math.round(bz * 100), A1 = Math.round(A * r), V = 100 - A, V1 = Math.round(V * (1 - r)), celdas = '';
      for (var i = 0; i < 100; i++) {
        var az = i < A, si = az ? i < A1 : i - A < V1;
        celdas += '<i class="' + (si ? 'si' : '') + '" style="--c:' + (az ? H[0].color : H[1].color) + '"></i>';
      }
      txt = 'De 100 taxis, ' + A + ' son azules y el testigo llamaría «azul» a ' + A1 + '. De los ' + V + ' verdes, también le diría «azul» a ' + V1 + '. ' +
        'Cuando dice «azul», acierta ' + A1 + ' de cada ' + (A1 + V1) + ' veces (la cuenta exacta da ' + pct(pa) + '): el testigo es bueno, pero hay muchos más verdes para confundir.';
      res.innerHTML = ejLeyenda(H, post) + '<div class="ej__grid" aria-hidden="true">' + celdas + '</div>' +
        '<p class="ej__ley ej__ley--grid"><span><i class="si"></i>el testigo diría «azul»</span><span><i></i>diría «verde»</span></p><p class="ej__txt">' + txt + '</p>';
      return;
    } else if (k === 'laplace') {
      var rr = v('acierto') / 100, num = $('[data-accion=ejModo].on', fig).dataset.v === 'num';
      out('acierto', v('acierto') + ' %');
      // si se equivoca, el numerado reparte el error entre 999 bolas; el de color siempre dice «blanca»
      var q = num ? 1 / 999 : 1, pe = rr * 0.001 / (rr * 0.001 + (1 - rr) * 0.999 * q);
      H = [{ nombre: num ? 'Salió la 79' : 'Salió blanca', color: '#B4553E' }, { nombre: 'No salió', color: '#9AA3AD' }];
      post = [pe, 1 - pe];
      txt = num ? 'Si se equivoca, la 79 es una entre 999 que podría haber dicho: el error casi nunca cae ahí. Lo que dice vale lo que vale el testigo.' :
        'Si se equivoca, siempre dice «blanca»: el error cae justo en lo que informa, y con una blanca entre mil, errores hay muchos más que blancas.';
    } else if (k === 'swinburne') {
      var t = v('t') / 100, ct = v('ct') / 100, fc = EJL.fc[v('fc')], fn = EJL.fn[v('fn')], c = t * ct;
      out('t', v('t') + ' %'); out('ct', v('ct') + ' %'); out('fc', unoEn(fc)); out('fn', unoEn(fn));
      var pc = c * fc / (c * fc + (1 - c) * fn), quiebre = fn / (fc + fn);
      H = [{ nombre: 'Dios se encarnó (c)', color: '#C9A961' }, { nombre: 'No', color: '#9AA3AD' }];
      post = [pc, 1 - pc];
      txt = 'Antes de mirar a Jesús, P(c | k) = ' + pct(t) + ' × ' + pct(ct) + ' = ' + pct(c) + '. La evidencia f es ' +
        Math.round(fc / fn).toLocaleString('es') + ' veces más esperable si hubo encarnación que si no, y eso lleva c a ' + pct(pc) + '. ' +
        'El resultado baja de 50 % recién cuando P(c | k) cae por debajo de ' + unoEn(quiebre) + '. ' +
        (v('t') === 50 && v('ct') === 50 && fc === 1 / 10 && fn === 1 / 1000 ? 'Son los números de Swinburne: 100/103, «algo como 0,97».' : 'Swinburne usa ½, ½, 1 en 10 y 1 en 1000.');
    } else if (k === 'mcgrew') {
      var L0 = v('prior'), sum = v('w') + v('d') + v('p'), L = L0 + sum;
      out('prior', '10' + sup(L0)); out('w', '×10' + sup(v('w'))); out('d', '×10' + sup(v('d'))); out('p', '×10' + sup(v('p')));
      H = [{ nombre: 'Resurrección', color: '#C9A961' }, { nombre: 'No', color: '#9AA3AD' }];
      var pr = 1 / (1 + Math.pow(10, -L)); post = [pr, 1 - pr];
      res.innerHTML = '<p class="ej__ley"><span style="--c:#C9A961"><i></i>Resurrección <b>' + probL(L) + '</b></span><span style="--c:#9AA3AD"><i></i>No</span></p>' + barraApilada(post, H) +
        '<p class="ej__txt">Los factores se multiplican, así que los exponentes se suman: ' + v('w') + ' + ' + v('d') + ' + ' + v('p') + ' = ' + sum +
        '. Con un prior de 10<sup>' + L0 + '</sup>, las razones finales quedan en 10<sup>' + L + '</sup>. ' +
        (L > 0 ? 'Gana la resurrección.' : L < 0 ? 'No alcanza: el prior pesa más.' : 'Empate.') +
        ' Casi todo el peso está en D: bajalo y fijate cuánto queda. McGrew y McGrew admiten que su independencia «casi seguro falla».</p>';
      return;
    } else if (k === 'maxdata') {
      var modo = function (g) { return $('.ej__modos[data-g=' + g + '] .on', fig).dataset.v; };
      var p0 = modo('prior') === 'esc' ? 1e-6 : 0.5 * 0.1 * 0.9, e2 = EJL.fn[v('e2')], e3 = EJL.fn[v('e3')];
      out('e2', unoEn(e2)); out('e3', unoEn(e3));
      var f2 = 0.9 / e2, f3 = Math.pow(0.8 / e3, modo('dep') === 'ind' ? 1 : 0.5);
      H = [{ nombre: 'Resurrección', color: '#C9A961' }, { nombre: 'Alternativa', color: '#9AA3AD' }];
      var pasos = [['Prior', 1], ['Crucifixión', 1], ['Apariciones', f2], ['Conversiones', f3]], Lp = Math.log10(p0 / (1 - p0)), filas = '';
      pasos.forEach(function (s) {
        Lp += Math.log10(s[1]);
        var pp = 1 / (1 + Math.pow(10, -Lp));
        filas += '<span>' + s[0] + (s[1] !== 1 || s[0] === 'Crucifixión' ? ' <small>' + factorTxt(s[1]) + '</small>' : '') + '</span>' + barraApilada([pp, 1 - pp], H, 'apilada--fina') + '<b>' + probL(Lp) + '</b>';
      });
      res.innerHTML = '<div class="ej__pasos">' + filas + '</div><p class="ej__txt">' +
        (modo('prior') === 'esc' ? 'Parte de un prior a propósito bajísimo, 1 en un millón. ' : 'El prior sale de una cadena: P(Dios) = 0,5, P(encarnación | Dios) = 0,1, P(resurrección | encarnación) = 0,9; 0,5 × 0,1 × 0,9 = 4,5 %. ') +
        'La crucifixión no mueve nada: la esperan las dos hipótesis. Las apariciones (0,9 contra ' + unoEn(e2) + ') y las conversiones de Santiago y Pablo (0,8 contra ' + unoEn(e3) + ') hacen todo el trabajo. ' +
        (modo('dep') === 'ind' ? 'El autor las cuenta como independientes; probá tratar las conversiones como parcialmente dependientes de las apariciones.' : 'Con las conversiones parcialmente dependientes, su factor cuenta como su raíz cuadrada (la regla de esta app).') + '</p>';
      return;
    }
    res.innerHTML = ejLeyenda(H, post) + '<p class="ej__txt">' + txt + '</p>';
  }

  function paginaEscalas() {
    var pct = function (x) { return x === 0 ? '0 %' : x === 1 ? '100 %' : pctBase(x); }; // los bordes de una franja son exactos
    function bloque(titulo, intro, filas) {
      return '<section class="esc"><h2>' + titulo + '</h2><p>' + intro + '</p><div class="esc__grid">' + filas + '</div></section>';
    }
    var cred = ESCALAS.credencia.map(function (n) {
      return '<div class="esc__item"><span class="esc__barra"><span style="height:' + (n.p * 100) + '%"></span></span><div>' +
        '<h3>' + n.nombre + ' <small>' + pct(n.lo) + ' – ' + pct(n.hi) + ' · cálculo ' + pct(n.p) + '</small></h3>' +
        '<p><b>Significa:</b> ' + n.sentido + '</p><p><b>Implica:</b> ' + n.implica + '</p></div></div>';
    }).join('');
    var expe = ESCALAS.expectativa.map(function (n) {
      return '<div class="esc__item' + (n.inescrutable ? ' esc__item--x' : '') + '"><span class="esc__barra"><span style="height:' + (n.inescrutable ? 100 : Math.sqrt(n.p) * 100) + '%"></span></span><div>' +
        '<h3>' + n.nombre + ' <small>' + (n.inescrutable ? 'cualquier valor entre ' + pct(n.lo) + ' y ' + pct(n.hi) : pct(n.lo) + ' – ' + pct(n.hi) + ' · cálculo ' + pct(n.p)) + '</small></h3>' +
        '<p><b>Significa:</b> ' + n.sentido + '</p><p><b>Implica:</b> ' + n.implica + '</p></div></div>';
    }).join('');
    var fz = ESCALAS.fuerza.map(function (n, i) {
      var sig = ESCALAS.fuerza[i + 1];
      return '<div class="esc__item"><span class="fz fz--' + n.nombre.toLowerCase().replace(' ', '-') + '">' + n.nombre + '</span><div>' +
        '<h3>Factor ' + (sig ? 'de ' + num(n.min) + ' a ' + num(sig.min) : 'mayor que ' + num(n.min)) + '</h3><p>' + n.sentido + '</p></div></div>';
    }).join('');
    var pres = ESCALAS.presuncion.map(function (n) {
      return '<div class="esc__item"><span class="fz">×' + n.f + '</span><div><h3>' + n.nombre + '</h3><p>' + n.sentido + '</p></div></div>';
    }).join('');
    var cert = ESCALAS.certeza.map(function (n) {
      return '<div class="esc__item"><span class="fz">c = ' + num(n.c) + '</span><div><h3>' + n.nombre + '</h3><p>' + n.sentido + '</p></div></div>';
    }).join('');
    var dep = ESCALAS.dependencia.map(function (n) {
      return '<div class="esc__item"><span class="fz">^' + num(n.peso) + '</span><div><h3>' + n.nombre + '</h3><p>' + n.sentido + '</p></div></div>';
    }).join('');
    return bloque('Probabilidad', 'Para los priors y para leer los posteriors: qué tan probable es una hipótesis. Es neutral entre leerla como grado de creencia o como grado de apoyo (ver «Probabilidad epistémica»). Franjas adaptadas de Kent (1964) y del lenguaje calibrado del IPCC, sin solapamiento. El valor «cálculo» es el que entra a la fórmula; la franja dice qué abarca el nombre. Sólo «Inescrutable» abre una banda de incertidumbre en el resultado.', cred) +
      bloque('Expectativa', 'Para la verosimilitud P(E | H): si la hipótesis fuera verdadera, ¿cuánto esperaría encontrar el dato? Sólo importan las proporciones entre hipótesis: si todas están en el mismo nivel, el dato no pesa.', expe) +
      bloque('Fuerza de un dato', 'El factor de Bayes entre la hipótesis que más espera el dato y la que menos, con los umbrales de Jeffreys (1939) en la versión de Kass y Raftery (1995).', fz) +
      bloque('Presunción', 'La carga de la prueba que reclama una hipótesis, como un multiplicador sobre las razones de su prior; sólo cuenta si se activa (ver «La carga de la prueba y las presunciones»).', pres) +
      bloque('Certeza del dato', 'Qué tan seguro estás de que el hecho ocurrió, partiendo de la indiferencia. La verosimilitud pasa a c·P(E | H) + (1 − c)·(1 − P(E | H)): actualización de Jeffrey en la forma de Field (ver «Evidencia incierta»). Con c = 1, la de siempre; cuanto más baja, menos pesa el dato.', cert) +
      bloque('Independencia', 'Exponente sobre el factor del dato. Un atenuador heurístico, no un teorema (ver «Evidencia acumulativa e independencia»).', dep);
  }

  function paginaFuentes() {
    var usadas = {};
    todasEntradas().forEach(function (x) { x.e.fuentes.forEach(function (k) { usadas[k] = 1; }); });
    return '<ul class="biblio">' + Object.keys(usadas).map(function (k) { return F[k]; }).sort(function (a, b) { return a.localeCompare(b, 'es'); })
      .map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul>';
  }

  /* ── Enrutado ───────────────────────────────────────────────────── */

  /* Enlaces profundos, para que otro sitio abra Statera en un punto preciso
     sin depender de él (disputationes es uno; puede haber otros):
       #taller?plantilla=<id>&dato=<id>   retoma (o crea) el caso de esa plantilla y abre el dato
       #taller?caso=<JSON en base64url>    importa un caso armado afuera
       #taller?z=<JSON deflate en base64url> lo mismo, comprimido («Copiar enlace del caso»)
       &volver=<url>&origen=<nombre>       enlace de vuelta al sitio de origen
     Se procesan una vez y la dirección vuelve a quedar limpia. */
  function enlaceProfundo(query) {
    var q = new URLSearchParams(query);
    var c = null;
    if (q.get('plantilla')) {
      var pl = CASOS.plantillas.filter(function (x) { return x.id === q.get('plantilla'); })[0];
      if (pl) {
        // el trabajo previo se respeta: se retoma el último caso salido de esa plantilla
        c = estado.casos.filter(function (x) { return plantillaDe(x) === pl; }).pop();
        if (!c) { c = desdePlantilla(pl); c.plantilla = pl.id; estado.casos.push(c); }
      }
    } else if (q.get('caso') || q.get('z')) {
      var dq = q.get('dato');
      (q.get('z') ? descomprimir(q.get('z')) : Promise.resolve().then(function () {
        return decodeURIComponent(escape(atob(q.get('caso').replace(/-/g, '+').replace(/_/g, '/'))));
      })).then(function (json) {
        var x = sanear(JSON.parse(json));
        if (!x) throw new Error('forma');
        recibir(x, dq);
      }).catch(function () {
        pedir({ titulo: 'No se pudo abrir el caso', texto: 'El enlace no trae un caso de Statera válido.' });
      });
    }
    if (c) {
      estado.actual = c.id;
      var d = q.get('dato') && dato(c, q.get('dato'));
      ui.sel = d ? d.id : null; ui.tab = 'ev'; ui.pagina = null; ui.irADato = !!d;
    }
    var v = q.get('volver');
    if (v) {
      ui.volver = null; // un «volver» inválido no deja en pie el anterior
      try {
        var u = new URL(v);
        // sólo http(s): una dirección «javascript:» o «data:» no puede colarse por la URL
        if (u.protocol === 'https:' || u.protocol === 'http:') ui.volver = { url: u.href, origen: (q.get('origen') || 'el sitio de origen').slice(0, 40) };
      } catch (e) { /* dirección inválida: sin enlace de vuelta */ }
      try { sessionStorage.setItem('statera.volver', JSON.stringify(ui.volver || null)); } catch (e) {}
    }
    guardar();
    history.replaceState(null, '', location.pathname + location.search + '#taller');
  }

  function ruta() {
    var crudo = (location.hash || '#taller').slice(1).split('?');
    if (crudo[1]) enlaceProfundo(crudo[1]);
    var h = crudo[0].split('/');
    ui.vista = ['taller', 'revelacion', 'enciclopedia'].indexOf(h[0]) >= 0 ? h[0] : 'taller';
    if (ui.vista === 'enciclopedia' && h[1]) { ui.encId = h[1]; ui.encSec = null; }
    if (ui.vista === 'revelacion') {
      // entrar a la revelación sella el caso; uno ya revelado abre en su resultado
      var c = caso();
      if (c.revelado) ui.paso = pasosDe(c) - 1;
      else if (!c.sellado) { c.sellado = true; ui.paso = 0; guardar(); }
    }
    pintar();
    desplazar(0, true);
    if (ui.irADato && ui.vista === 'taller') {
      // viene de «Editar» en la revisión: bajar hasta el dato, debajo del encabezado y la barra mini
      ui.irADato = false;
      requestAnimationFrame(function () {
        var det = $('.md__det');
        if (det) desplazar(det, false, -(altoTop() + 64));
      });
    }
  }

  function pintar() {
    if (ui.vista !== 'taller') mostrarMini(false);
    ['taller', 'revelacion', 'enciclopedia'].forEach(function (v) {
      $('#v-' + v).hidden = v !== ui.vista;
    });
    $$('[data-nav]').forEach(function (a) { a.classList.toggle('on', a.dataset.nav === ui.vista); });
    if (ui.vista === 'taller') pintarTaller();
    else if (ui.vista === 'revelacion') pintarRevelacion();
    else pintarEnciclopedia();
  }

  /* ── Eventos ────────────────────────────────────────────────────── */

  function fijarEntrada(c, ref, entrada) {
    var p = ref.split(':');
    if (p[0] === 'prior') {
      var h = hip(c, p[1]);
      anotar(c, 'Prior de «' + h.nombre + '»: ' + nivelTxt(h.prior, 'credencia') + ' → ' + nivelTxt(entrada, 'credencia'));
      h.prior = entrada;
    } else if (p[0] === 'lik') {
      var e = dato(c, p[1]), hh = hip(c, p[2]);
      e.lik = e.lik || {};
      anotar(c, '«' + (e.titulo || 'dato') + '» bajo «' + hh.nombre + '»: ' + nivelTxt(e.lik[p[2]], 'expectativa') + ' → ' + nivelTxt(entrada, 'expectativa'));
      e.lik[p[2]] = entrada;
    } else if (p[0] === 'lec') {
      var l = lectura(c, p[1]), el = dato(c, p[2]), hl = hip(c, p[3]);
      l.lik = l.lik || {}; l.lik[p[2]] = l.lik[p[2]] || {};
      anotar(c, 'Lectura de «' + (l.nombre || 'evaluador') + '», «' + (el.titulo || 'dato') + '» bajo «' + hl.nombre + '»: ' + nivelTxt(l.lik[p[2]][p[3]], 'expectativa') + ' → ' + nivelTxt(entrada, 'expectativa'));
      l.lik[p[2]][p[3]] = entrada;
    } else if (p[0] === 'aux') {
      var ea = dato(c, p[1]), ha = hip(c, p[2]), xa = ea.aux[p[2]];
      anotar(c, '«' + (ea.titulo || 'dato') + '» bajo «' + ha.nombre + '» con su auxiliar: ' + nivelTxt(xa.lik, 'expectativa') + ' → ' + nivelTxt(entrada, 'expectativa'));
      xa.lik = entrada;
    } else if (p[0] === 'intu') {
      c.intuicion = c.intuicion || {};
      c.intuicion.n = entrada.n || ESCALAS.leer(+entrada.v || 0.5).k;
    }
  }

  /* Cambia un dato de lugar: el orden es el de la trayectoria. */
  function moverDato(c, e, d) {
    var k = c.evidencia.indexOf(e), dst = k + d;
    if (!e || dst < 0 || dst >= c.evidencia.length) return;
    c.evidencia.splice(dst, 0, c.evidencia.splice(k, 1)[0]);
    anotar(c, '«' + (e.titulo || 'dato') + '» pasa de E' + (k + 1) + ' a E' + (dst + 1));
    ui.sel = e.id; ui.pagina = null;
    guardar(); pintar();
    var b = $('[data-accion=mover][data-d="' + d + '"]'); // el foco sigue en la flecha, para repetir
    if (b && !b.disabled && document.activeElement === document.body) b.focus({ preventScroll: true });
  }

  function repintarSelector(sel, entrada) {
    var escala = sel.dataset.escala;
    var grande = sel.classList.contains('sel--grande');
    var esNum = entrada && entrada.v != null && entrada.v !== '';
    var rg = rangoDe(entrada, escala), modo = ui.rango === sel.dataset.ref;
    $$('.ficha', sel).forEach(function (f) {
      var on = !esNum && f.dataset.nivel === entrada.n, n = ESCALAS.nivel(escala, f.dataset.nivel);
      f.classList.toggle('on', on || !!(rg && f.dataset.nivel === entrada.hasta));
      f.classList.toggle('en-rango', !!(rg && !n.inescrutable && n.p > rg[0].p && n.p < rg[1].p));
      f.setAttribute('aria-checked', on);
      if (!esNum) f.tabIndex = on ? 0 : -1;
    });
    sel.dataset.en = JSON.stringify(entrada || null);
    sel.classList.toggle('sel--num', !!esNum);
    sel.classList.toggle('sel--rango', modo);
    var br = $('.sel__rango', sel);
    if (br) { br.textContent = botonRango(rg, modo); br.setAttribute('aria-pressed', modo || !!rg); }
    if (!esNum) $('[data-num]', sel).value = '';
    $('[data-leyenda]', sel).innerHTML = leyenda(escala, entrada, grande, modo);
  }

  document.addEventListener('click', function (ev) {
    $$('details.paleta[open], details.menu[open]').forEach(function (d) { if (!d.contains(ev.target)) d.open = false; });
    var c = caso();
    var ficha = ev.target.closest('.sel .ficha'); // las de los ejemplos de la enciclopedia van por su acción
    if (ficha) {
      var sel = ficha.closest('.sel'), entrada = { n: ficha.dataset.nivel };
      if (ui.rango === sel.dataset.ref) {
        // en modo rango: el primer toque fija un extremo (si no lo había), el segundo, el otro
        var prev = JSON.parse(sel.dataset.en || 'null'), esc_ = sel.dataset.escala;
        var cand = prev && prev.n && { n: prev.n, hasta: ficha.dataset.nivel };
        if (cand && rangoDe(cand, esc_)) { entrada = cand; ui.rango = null; }
        else if (ESCALAS.nivel(esc_, ficha.dataset.nivel).inescrutable || (prev && prev.n === ficha.dataset.nivel)) ui.rango = null;
      }
      fijarEntrada(c, sel.dataset.ref, entrada);
      repintarSelector(sel, entrada);
      guardar(); refrescar();
      if (sel.dataset.ref === 'intu') pintarRevelacion();
      return;
    }

    var b = ev.target.closest('[data-accion]');
    if (!b || b.tagName === 'SELECT' || b.tagName === 'INPUT') return;
    var a = b.dataset.accion;
    var card = b.closest('[data-h]'), cardE = b.closest('[data-e]');
    var menu = b.closest('details.menu'); if (menu) menu.open = false;

    switch (a) {
      case 'nuevo': dialogoNuevo(); return;
      case 'duplicar':
        var d = desdePlantilla(c);
        d.titulo = c.titulo + ' (copia)'; d.sellado = false; d.revelado = null; d.bitacora = []; d.intuicion = null;
        estado.casos.push(d); estado.actual = d.id; break;
      case 'borrar':
        pedir({ titulo: '¿Borrar «' + c.titulo + '»?', texto: 'Se puede deshacer mientras esta pestaña siga abierta; después, sólo si lo exportaste.', aceptar: 'Borrar caso', peligro: true }, function () {
          estado.casos = estado.casos.filter(function (x) { return x.id !== c.id; });
          if (!estado.casos.length) estado.casos.push(desdePlantilla(CASOS.vacio()));
          estado.actual = estado.casos[0].id;
          guardar(); pintar();
        });
        return;
      case 'reiniciar':
        var pl = plantillaDe(c);
        // una plantilla "con valores" trae números propios; las abiertas vienen en neutral
        var conValores = pl && (pl.hipotesis.some(function (x) { return x.prior && x.prior.n !== 'c5'; }) || pl.evidencia.some(function (x) { return Object.keys(x.lik || {}).length; }));
        pedir({
          titulo: '¿Reiniciar los valores?',
          texto: (conValores ?
            'Vuelven los priors, las expectativas y la independencia originales de «' + pl.titulo + '».' :
            pl ? 'Todos los priors vuelven a Equilibrio y todas las expectativas a Indiferente; la independencia de cada dato, a la de la plantilla.' :
            'Todos los priors vuelven a Equilibrio, todas las expectativas a Indiferente y cada dato a Independiente.') +
            ' Títulos, descripciones y notas se conservan.',
          aceptar: 'Reiniciar valores', peligro: true
        }, function () { reiniciarValores(c); guardar(); pintar(); });
        return;
      case 'exportar': exportar(c); return;
      case 'enlace': copiarEnlace(c); return;
      case 'imprimir': imprimir(c); return;
      case 'compartir': dialogoCompartir(c); return;
      case 'markdown': descargar(informeMd(c), nombreArchivo(c) + '.md', 'text/markdown'); return;
      case 'versiones': dialogoVersiones(c); return;
      case 'deshacer': historia(true); return;
      case 'rehacer': historia(false); return;
      case 'importar': $('#importar').click(); return;
      case 'addHip':
        var color = CASOS.COLORES.filter(function (x) { return !c.hipotesis.some(function (h) { return h.color === x; }); })[0] || CASOS.COLORES[c.hipotesis.length % CASOS.COLORES.length];
        var nh = { id: uid(), nombre: 'Hipótesis ' + String.fromCharCode(65 + c.hipotesis.length), desc: '', prior: { n: 'c5' }, color: color };
        c.hipotesis.push(nh); anotar(c, 'Hipótesis agregada: «' + nh.nombre + '»'); break;
      case 'quitarHip':
        var h = hip(c, card.dataset.h);
        pedir({ titulo: '¿Quitar «' + h.nombre + '»?', texto: 'Se pierden su prior y lo que esperaba de cada dato.', aceptar: 'Quitar hipótesis', peligro: true }, function () {
          c.hipotesis = c.hipotesis.filter(function (x) { return x !== h; });
          c.evidencia.forEach(function (e) { if (e.lik) delete e.lik[h.id]; if (e.aux) delete e.aux[h.id]; });
          (c.lecturas || []).forEach(function (l) { Object.keys(l.lik || {}).forEach(function (k) { delete l.lik[k][h.id]; }); });
          anotar(c, 'Hipótesis quitada: «' + h.nombre + '»');
          guardar(); pintar();
        });
        return;
      case 'addDato':
        var ne = { id: uid(), titulo: '', desc: '', notas: [], lik: {}, dep: 'ind' };
        c.evidencia.push(ne); anotar(c, 'Dato agregado (E' + c.evidencia.length + ')');
        ui.sel = ne.id; ui.tab = 'ev'; ui.pagina = null;
        guardar(); pintar();
        var el = $('[data-e="' + ne.id + '"] .ev__titulo'); if (el) { el.focus({ preventScroll: true }); desplazar(el.closest('.ev'), false, -120); }
        return;
      case 'quitarDato':
        var e = dato(c, cardE.dataset.e);
        var quitar = function () {
          var ki = c.evidencia.indexOf(e);
          c.evidencia = c.evidencia.filter(function (x) { return x !== e; });
          c.evidencia.forEach(function (x) { if (x.raiz === e.id) delete x.raiz; }); // sus subordinados quedan sueltos
          (c.lecturas || []).forEach(function (l) { if (l.lik) delete l.lik[e.id]; });
          var vecino = c.evidencia[Math.min(ki, c.evidencia.length - 1)];
          ui.sel = vecino ? vecino.id : null;
          anotar(c, 'Dato quitado: «' + (e.titulo || 'sin título') + '»');
          guardar(); pintar();
        };
        if (e.titulo || conNotas(e)) pedir({ titulo: '¿Quitar este dato?', texto: '«' + (e.titulo || 'Sin título') + '», con sus notas y sus pesos.', aceptar: 'Quitar dato', peligro: true }, quitar);
        else quitar();
        return;
      case 'tab': ui.tab = b.dataset.t; break;
      case 'guia':
        if (b.dataset.g === 'fin') cerrarGuia();
        else { guia = Math.max(0, guia + +b.dataset.g); pintarGuia(); }
        return;
      case 'recorrido': abrirGuia(); return;
      case 'filtro': cambiarFiltro(c, b.dataset.f); return;
      case 'notaNueva':
        var eN = cardE ? cardE.dataset.e : ui.sel;
        var previo = ui.notaEdit && ui.notaEdit.e === eN && ui.notaEdit.id === 'nueva' ? ui.notaEdit.borrador : null; // el borrador vuelve
        abrirEditor(c, eN, 'nueva', previo || { html: '', cita: '', url: '', conRef: false }, ev); return;
      case 'verNota': verNota(c, cardE.dataset.e, b.dataset.nota, ev); return;
      case 'notasDato':
        var eD = dato(c, b.dataset.id), ult = (eD.notas || []).slice().sort(function (x, y) { return x.t < y.t ? 1 : -1; })[0];
        if (ult) verNota(c, eD.id, ult.id, ev);
        else abrirEditor(c, eD.id, 'nueva', ui.notaEdit && ui.notaEdit.e === eD.id && ui.notaEdit.id === 'nueva' ? ui.notaEdit.borrador : { html: '', cita: '', url: '', conRef: false }, ev);
        return;
      case 'notaEditar':
        var cajaE = b.closest('[data-nota]'), eE = dato(c, cajaE.dataset.e), nE = eE.notas.filter(function (x) { return x.id === cajaE.dataset.nota; })[0];
        b.closest('dialog').cerrar();
        abrirEditor(c, eE.id, nE.id, { html: nE.html || esc(nE.texto || '').replace(/\n/g, '<br>'), cita: (nE.ref && nE.ref.cita) || '', url: (nE.ref && nE.ref.url) || '', conRef: !!nE.ref });
        return;
      case 'notaQuitar':
        var cajaQ = b.closest('[data-nota]'), eQ = dato(c, cajaQ.dataset.e), dlgQ = b.closest('dialog');
        confirmarBorrarNota(function () {
          eQ.notas = eQ.notas.filter(function (x) { return x.id !== cajaQ.dataset.nota; });
          dlgQ.cerrar(); guardar(); pintar();
        });
        return;
      case 'notaConRef':
        ui.notaEdit.borrador.conRef = true;
        b.outerHTML = '<div class="nota__refcampos"><input data-borrador="cita" placeholder="Referencia: autor (año), obra, página" aria-label="Referencia">' +
          '<input data-borrador="url" inputmode="url" placeholder="Enlace (opcional): https://…" aria-label="Enlace"></div>';
        var ci = $('dialog.mh [data-borrador=cita]'); if (ci) ci.focus();
        return;
      case 'notaCancelar':
        if (ui.notaEdit && ui.notaEdit.id !== 'nueva') ui.notaEdit = null; // una edición cancelada se descarta; una nota nueva queda como borrador
        b.closest('dialog').cerrar(); pintar(); return;
      case 'notaGuardar': guardarNota(c); return;
      case 'notaBorrar':
        // desde el editor: una nota guardada se borra (y se deshace con Ctrl+Z);
        // una nueva descarta su borrador, con confirmación si ya tiene texto
        var edB = ui.notaEdit, dlgB = b.closest('dialog');
        if (!edB) { dlgB.cerrar(); return; }
        if (edB.id !== 'nueva') {
          confirmarBorrarNota(function () {
            var eB = dato(c, edB.e);
            eB.notas = eB.notas.filter(function (x) { return x.id !== edB.id; });
            ui.notaEdit = null; dlgB.cerrar(); guardar(); pintar();
          });
          return;
        }
        var descartar = function () { ui.notaEdit = null; dlgB.cerrar(); pintar(); };
        if (htmlATexto(edB.borrador.html) || (edB.borrador.cita || '').trim()) pedir({ titulo: '¿Borrar esta nota?', texto: 'Todavía no está guardada: lo escrito se pierde.', aceptar: 'Borrar', peligro: true }, descartar);
        else descartar();
        return;
      case 'fmt':
        var cmp = $('dialog.mh .rt__campo'); if (cmp) cmp.focus();
        document.execCommand(b.dataset.cmd, false, null);
        if (cmp) { ui.notaEdit.borrador.html = cmp.innerHTML; marcarFormatos(b.closest('dialog')); }
        return;
      case 'notasTodas': ui.notasAbiertas = ui.notasAbiertas === cardE.dataset.e ? null : cardE.dataset.e; pintar(); return;
      case 'verDato':
        var abierta = b.closest('dialog'); if (abierta) abierta.close();
        modalDato(c, b.dataset.id, ev); return;
      case 'redZoom': var sv = $('[data-red] svg'); if (sv && sv._zoom) sv._zoom(+b.dataset.z); return;
      case 'addLec':
        c.lecturas = (c.lecturas || []).concat([{ id: uid(), nombre: '', escuela: '', lik: {} }]);
        guardar(); pintar();
        var nl = $$('.eval .eval__nombre').pop(); if (nl) nl.focus({ preventScroll: true });
        return;
      case 'quitarLec':
        var lq = lectura(c, b.closest('[data-lec]').dataset.lec);
        var sacar = function () {
          c.lecturas = c.lecturas.filter(function (x) { return x !== lq; });
          if (ui.lectura === lq.id) ui.lectura = null;
          anotar(c, 'Evaluador quitado: «' + (lq.nombre || 'sin nombre') + '»');
          guardar(); pintar();
        };
        if (cargados(c, lq)) pedir({ titulo: '¿Quitar a «' + (lq.nombre || 'este evaluador') + '»?', texto: 'Se pierden sus ' + cargados(c, lq) + ' pesos. Se puede deshacer mientras la pestaña siga abierta.', aceptar: 'Quitar', peligro: true }, sacar);
        else sacar();
        return;
      case 'pesarComo':
        ui.lectura = b.dataset.id || null; ui.tab = 'ev';
        pintar(); return;
      case 'presN':
        var hn = hip(c, card.dataset.h), antesN = ESCALAS.nivel('presuncion', hn.pres.n).nombre.toLowerCase();
        hn.pres.n = b.dataset.n;
        if (hn.pres.on) anotar(c, 'Presunción de «' + hn.nombre + '»: ' + antesN + ' → ' + ESCALAS.nivel('presuncion', hn.pres.n).nombre.toLowerCase());
        $$('.chip', b.parentNode).forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); });
        guardar(); refrescar(); return;
      case 'auxAntes':
        var ht = hip(c, card.dataset.h), at = ht.aux.filter(function (y) { return y.id === b.closest('[data-aux]').dataset.aux; })[0];
        at.antes = b.dataset.v;
        $$('.chip', b.parentNode).forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); });
        b.closest('.aux').classList.toggle('aux--adhoc', at.antes === 'no');
        guardar(); refrescar(); return;
      case 'modoDes':
        anotar(c, 'Desacuerdo entre evaluadores: ' + (c.desacuerdo || 'banda') + ' → ' + b.dataset.v);
        c.desacuerdo = b.dataset.v; guardar(); pintar(); return;
      case 'addAux':
        var hx = hip(c, card.dataset.h);
        hx.aux = (hx.aux || []).concat([{ id: uid(), nombre: '', prior: { n: 'c5' }, antes: '', nota: '' }]);
        guardar(); pintar();
        var na = $$('[data-h="' + hx.id + '"] .aux__nombre').pop(); if (na) na.focus({ preventScroll: true });
        return;
      case 'quitarAux':
        var hy = hip(c, card.dataset.h), ida = b.closest('[data-aux]').dataset.aux;
        var ax = hy.aux.filter(function (y) { return y.id === ida; })[0];
        hy.aux = hy.aux.filter(function (y) { return y !== ax; });
        c.evidencia.forEach(function (e) { if (e.aux && e.aux[hy.id] && e.aux[hy.id].a === ida) delete e.aux[hy.id]; });
        anotar(c, 'Auxiliar de «' + hy.nombre + '» quitada: «' + (ax.nombre || 'sin nombre') + '»');
        guardar(); pintar(); return;
      case 'quitarAbs':
        var eb = dato(c, cardE.dataset.e), hb = hip(c, b.dataset.h);
        anotar(c, '«' + (eb.titulo || 'dato') + '» bajo «' + hb.nombre + '»: sin auxiliar');
        delete eb.aux[b.dataset.h];
        guardar(); pintar(); return;
      case 'addPres':
        hip(c, card.dataset.h).pres = { n: 'p4', on: false, nota: '' };
        guardar(); pintar();
        var pn = $('[data-h="' + card.dataset.h + '"] .ajuste__nota'); if (pn) pn.focus({ preventScroll: true });
        return;
      case 'quitarPres':
        var hq = hip(c, card.dataset.h);
        if (hq.pres.on) anotar(c, 'Presunción de «' + hq.nombre + '» quitada');
        delete hq.pres; guardar(); pintar(); return;
      case 'mover': moverDato(c, dato(c, cardE.dataset.e), +b.dataset.d); return;
      case 'vistaEv':
        ui.vistaEv = b.dataset.v; ui.pagina = null;
        try { localStorage.setItem('statera.vistaEv', ui.vistaEv); } catch (e) {}
        break;
      case 'selFicha':
        var dlgAbierta = b.closest('dialog'); if (dlgAbierta) dlgAbierta.close();
        ui.sel = b.dataset.id; ui.vistaEv = 'ficha'; ui.pagina = null;
        try { localStorage.setItem('statera.vistaEv', 'ficha'); } catch (e) {}
        pintar();
        var df = $('.md__det'); if (df) desplazar(df, false, -(altoTop() + 64));
        return;
      case 'resTab':
        ui.resTab = b.dataset.t;
        if (ui.vista === 'taller') { refrescar(); return; }
        break;
      case 'pagina': ui.pagina = +b.dataset.p; break;
      case 'color':
        hip(c, card.dataset.h).color = b.dataset.c;
        break;
      case 'verHip': modalHip(c, +b.dataset.i, ev); return;
      case 'encSec':
        ui.encSec = +b.dataset.i;
        $('[data-indice]').innerHTML = indice(ui.encId);
        return;
      case 'selDato':
        ui.sel = b.dataset.id; ui.tab = 'ev'; ui.pagina = null;
        if (ui.vista !== 'taller') { location.hash = '#taller'; return; }
        pintar();
        var det = $('.md__det');
        if (det && det.getBoundingClientRect().top < 64) desplazar(det, false, -110);
        return;
      case 'pasoAdelante': ui.paso++; pintar(); desplazar(0, true); return;
      case 'pasoAtras': ui.paso = Math.max(0, ui.paso - 1); pintar(); desplazar(0, true); return;
      case 'irPaso': ui.paso = +b.dataset.i; pintar(); desplazar(0, true); return;
      case 'revPag': ui.revPag = +b.dataset.p; pintar(); return;
      case 'editarDato':
        ui.sel = b.dataset.id; ui.tab = 'ev'; ui.pagina = null; ui.irADato = true;
        location.hash = '#taller';
        return;
      case 'ejFicha': {
        var fl = b.parentNode;
        fl.dataset.v = b.dataset.v;
        $$('.ficha', fl).forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); });
        actualizarEjemplo(b.closest('[data-ejemplo]'));
        return;
      }
      case 'ejModo': {
        var fe = b.closest('[data-ejemplo]');
        $$('[data-accion=ejModo]', b.closest('.ej__modos')).forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', x === b); });
        actualizarEjemplo(fe);
        return;
      }
      case 'rango': {
        var sr = b.closest('.sel'), en = JSON.parse(sr.dataset.en || 'null');
        if (rangoDe(en, sr.dataset.escala)) {
          en = { n: en.n }; ui.rango = null;
          fijarEntrada(c, sr.dataset.ref, en); guardar(); refrescar();
        } else ui.rango = ui.rango === sr.dataset.ref ? null : sr.dataset.ref;
        repintarSelector(sr, en || { n: sr.dataset.escala === 'credencia' ? 'c5' : 'e4' });
        return;
      }
      case 'intuH':
        c.intuicion = c.intuicion || {};
        c.intuicion.h = b.dataset.id;
        if (!c.intuicion.n) c.intuicion.n = 'c7';
        break;
      case 'revelar':
        c.sellado = true;
        c.revelado = { t: new Date().toISOString(), post: Bayes.calcular(c).post.map(function (x) { return x.p; }) };
        anotarCalib(c);
        c.bitacora = [];
        ui.paso = pasosDe(c) - 1; ui.recienRevelado = true; break;
      case 'resellar':
        pedir({ titulo: '¿Sellar de nuevo?', texto: 'Se borran la revelación anterior, tu intuición y la bitácora. Los pesos quedan como están.', aceptar: 'Sellar y repetir' }, function () {
          c.sellado = true; c.revelado = null; c.intuicion = null; c.bitacora = [];
          ui.paso = 0; guardar();
          if (ui.vista !== 'revelacion') location.hash = '#revelacion'; else pintar();
        });
        return;
      default: return;
    }
    guardar(); pintar();
  });

  document.addEventListener('input', function (ev) {
    var t = ev.target, c = caso();
    if (t.dataset.campo) { c[t.dataset.campo] = t.value; guardar(t); return; }
    if (t.dataset.hcampo) {
      var h = hip(c, t.closest('[data-h]').dataset.h);
      h[t.dataset.hcampo] = t.value;
      guardar(t); // el color se repinta en 'change': repintar en cada 'input' cerraría el selector nativo
      if (t.dataset.hcampo === 'nombre') refrescar();
      return;
    }
    if (t.dataset.borrador && ui.notaEdit) { ui.notaEdit.borrador[t.dataset.borrador] = t.value; return; }
    if (t.dataset.ecampo === 'titulo' || t.dataset.ecampo === 'desc') {
      var de = t.closest('[data-e]').dataset.e;
      dato(c, de)[t.dataset.ecampo] = t.value;
      var lt = t.dataset.ecampo === 'titulo' && $('.li[data-id="' + de + '"] .li__t');
      if (lt) lt.textContent = t.value || 'Sin título';
      guardar(t); return;
    }
    if (t.dataset.lcampo) {
      lectura(c, t.closest('[data-lec]').dataset.lec)[t.dataset.lcampo] = t.value;
      guardar(t);
      if (t.dataset.lcampo === 'escuela') refrescar(); // la escuela decide cuántas voces son
      return;
    }
    if (t.dataset.acampo === 'nombre' || t.dataset.acampo === 'nota') {
      var hv = hip(c, t.closest('[data-h]').dataset.h);
      hv.aux.filter(function (y) { return y.id === t.closest('[data-aux]').dataset.aux; })[0][t.dataset.acampo] = t.value;
      guardar(t); return;
    }
    if (t.dataset.pcampo === 'nota') {
      hip(c, t.closest('[data-h]').dataset.h).pres.nota = t.value;
      guardar(t); return;
    }
    if (t.hasAttribute('data-num')) {
      var sel = t.closest('.sel');
      var v = t.value === '' ? null : Math.min(1, Math.max(0, parseFloat(t.value.replace(',', '.'))));
      if (t.value !== '' && isNaN(v)) return;
      var actual = $('.ficha.on', sel);
      var entrada = v == null ? { n: actual ? actual.dataset.nivel : (sel.dataset.escala === 'credencia' ? 'c5' : 'e4') } : { v: v };
      fijarEntrada(c, sel.dataset.ref, entrada);
      sel.classList.toggle('sel--num', v != null);
      $$('.ficha', sel).forEach(function (f) { if (v != null) { f.classList.remove('on'); f.setAttribute('aria-checked', 'false'); } });
      $('[data-leyenda]', sel).innerHTML = leyenda(sel.dataset.escala, entrada, sel.classList.contains('sel--grande'));
      guardar(t); refrescar();
      return;
    }
    if (t.dataset.ej) { actualizarEjemplo(t.closest('[data-ejemplo]')); return; }
    if (t.dataset.accion === 'buscar') {
      ui.encQ = t.value;
      var ix = $('[data-indice]'), q = ui.encQ.trim();
      ix.innerHTML = indice(ui.encId);
      // en el celular el índice es un desplegable: los resultados tienen que verse
      var dm = ix.closest('details');
      if (q) dm.open = true;
      else if (!window.matchMedia('(min-width: 861px)').matches) dm.open = false;
      var nr = $$('li', ix).length;
      $('[data-idx-t]').textContent = q ? (nr ? nr + (nr > 1 ? ' resultados' : ' resultado') : 'sin resultados') : (todasEntradas().filter(function (x) { return x.e.id === ui.encId; })[0] || todasEntradas()[0]).e.titulo;
    }
  });

  // el título del dato es una línea aunque se escriba en un textarea;
  // fuera de los campos, ← y → recorren los datos
  document.addEventListener('keydown', function (ev) {
    var campo = /^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName) || ev.target.isContentEditable;
    if (guia != null && ev.key === 'Escape' && !$('dialog[open]')) { cerrarGuia(); return; }
    if (ev.target.closest && ev.target.closest('.mh--nota') && ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey)) { ev.preventDefault(); guardarNota(caso()); return; }
    // en una fila de fichas, las flechas eligen el nivel (como un grupo de radios)
    var fi = ev.target.classList && ev.target.classList.contains('ficha') && !ev.altKey && !ev.ctrlKey && !ev.metaKey;
    var paso = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, Home: -99, End: 99 }[ev.key];
    if (fi && paso) {
      ev.preventDefault();
      var fs = $$('.ficha', ev.target.parentNode), k = fs.indexOf(ev.target);
      var dest = fs[Math.min(fs.length - 1, Math.max(0, k + paso))];
      if (dest !== ev.target || !dest.classList.contains('on')) {
        var ref = dest.closest('.sel').dataset.ref, nv = dest.dataset.nivel;
        dest.focus(); dest.click();
        // si la vista se rehízo (la intuición repinta la revelación), el foco vuelve a la ficha
        var otra = $('.sel[data-ref="' + ref + '"] .ficha[data-nivel="' + nv + '"]');
        if (otra && otra !== document.activeElement) otra.focus();
      }
      return;
    }
    // Ctrl+Z / Ctrl+Mayús+Z / Ctrl+Y: en un campo de texto deshace el navegador; fuera, el caso
    var escribe = ev.target.tagName === 'TEXTAREA' || ev.target.isContentEditable || (ev.target.tagName === 'INPUT' && /^(text|number|search)$/.test(ev.target.type));
    if ((ev.ctrlKey || ev.metaKey) && !ev.altKey && /^[zy]$/i.test(ev.key) && !escribe && !$('dialog[open]')) {
      ev.preventDefault();
      historia(ev.key.toLowerCase() === 'z' && !ev.shiftKey);
      return;
    }
    if (!campo && ev.altKey && !ev.ctrlKey && !ev.metaKey && (ev.key === 'ArrowUp' || ev.key === 'ArrowDown') && ui.vista === 'taller' && ui.tab === 'ev' && ui.vistaEv === 'ficha' && dato(caso(), ui.sel)) {
      ev.preventDefault(); moverDato(caso(), dato(caso(), ui.sel), ev.key === 'ArrowUp' ? -1 : 1); return;
    }
    if (!campo && !ev.altKey && !ev.ctrlKey && !ev.metaKey && (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') && ui.vista === 'taller' && ui.tab === 'ev') {
      var paso = $(ev.key === 'ArrowLeft' ? '.md__paso--ant' : '.md__paso--sig');
      if (paso && paso.dataset.accion === 'selDato') { ev.preventDefault(); paso.click(); }
      return;
    }
    if (ev.target.dataset && ev.target.dataset.celda && /^[0-9.,]$/.test(ev.key) && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {
      ev.preventDefault(); numeroCelda(ev.target.dataset.celda, ev.key); return;
    }
    if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.dataset && /^(verHip|verDato)$/.test(ev.target.dataset.accion)) {
      ev.preventDefault(); ev.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); return;
    }
    if (ev.key === 'Enter' && (ev.target.classList.contains('rev__titulo') || ev.target.classList.contains('ev__titulo'))) ev.preventDefault();
  });

  document.addEventListener('change', function (ev) {
    var t = ev.target, c = caso();
    if (t.dataset.hcampo === 'color') { pintar(); return; }
    if (t.dataset.celda) {
      if (t.value === '=') return;
      if (t.value === 'num') return numeroCelda(t.dataset.celda);
      fijarEntrada(c, t.dataset.celda, { n: t.value });
      guardar(); repintarCelda(c, t.dataset.celda); refrescar();
      return;
    }
    if (t.dataset.accion === 'elegir') { estado.actual = t.value; ui.sel = null; ui.pagina = null; ui.paso = 0; guardar(); pintar(); return; }
    if (t.dataset.accion === 'sellar') {
      var aplicar = function () {
        c.sellado = t.checked;
        if (!t.checked) { c.revelado = null; c.intuicion = null; c.bitacora = []; }
        guardar(); refrescar();
      };
      if (!t.checked && c.sellado && !c.revelado) {
        t.checked = true; // vuelve a su lugar hasta que se confirme
        pedir({ titulo: '¿Quitar el sello sin revelar?', texto: 'Vas a ver el resultado sin pasar por la revelación, y el ejercicio pierde su ciego.', aceptar: 'Quitar sello', peligro: true }, function () {
          t.checked = false; aplicar();
        });
        return;
      }
      aplicar(); return;
    }
    if (t.dataset.lcampo === 'escuela' || t.dataset.lcampo === 'nombre') {
      // la escuela reagrupa: se rehace la vista, y el foco sigue donde iba (Tab al campo siguiente)
      setTimeout(function () {
        var f = document.activeElement, fl = f && f.closest && f.closest('[data-lec]'), fc = f && f.dataset && f.dataset.lcampo;
        pintar();
        var nf = fl && fc && $('[data-lec="' + fl.dataset.lec + '"] [data-lcampo="' + fc + '"]');
        if (nf) nf.focus({ preventScroll: true });
      }, 0);
      return;
    }
    if (t.hasAttribute('data-filtro')) { cambiarFiltro(c, t.value); return; }
    if (t.hasAttribute('data-pesa')) { ui.lectura = t.value || null; pintar(); return; }
    if (t.hasAttribute('data-desacuerdo')) {
      anotar(c, 'Desacuerdo entre evaluadores: ' + (c.desacuerdo || 'banda') + ' → ' + t.value);
      c.desacuerdo = t.value; guardar(); refrescar(); return;
    }
    if (t.hasAttribute('data-absorbe')) {
      if (!t.value) return;
      var ez = dato(c, t.closest('[data-e]').dataset.e), hz = hip(c, t.value.split(':')[0]);
      var az = hz.aux.filter(function (y) { return y.id === t.value.split(':')[1]; })[0];
      ez.aux = ez.aux || {};
      // con la auxiliar arranca igual que sin ella: nada cambia hasta que se pese
      ez.aux[hz.id] = { a: az.id, lik: clonar((ez.lik && ez.lik[hz.id]) || { n: 'e4' }) };
      anotar(c, '«' + (ez.titulo || 'dato') + '» bajo «' + hz.nombre + '»: lo absorbe «' + (az.nombre || 'la auxiliar') + '»');
      guardar(); pintar(); return;
    }
    if (t.dataset.acampo === 'prior' || t.dataset.acampo === 'antes') {
      var hw = hip(c, t.closest('[data-h]').dataset.h), aw = hw.aux.filter(function (y) { return y.id === t.closest('[data-aux]').dataset.aux; })[0];
      if (t.dataset.acampo === 'prior') {
        anotar(c, 'P(A | H) de «' + (aw.nombre || 'auxiliar') + '»: ' + nivelTxt(aw.prior, 'credencia') + ' → ' + nivelTxt({ n: t.value }, 'credencia'));
        aw.prior = { n: t.value };
      }
      guardar(); pintar(); return;
    }
    if (t.dataset.pcampo === 'on' || t.dataset.pcampo === 'n') {
      var hp = hip(c, t.closest('[data-h]').dataset.h), antes = hp.pres.on ? 'activa, ' + ESCALAS.nivel('presuncion', hp.pres.n).nombre.toLowerCase() : 'sin aplicar';
      if (t.dataset.pcampo === 'on') hp.pres.on = t.checked; else hp.pres.n = t.value;
      anotar(c, 'Presunción de «' + hp.nombre + '»: ' + antes + ' → ' + (hp.pres.on ? 'activa, ' + ESCALAS.nivel('presuncion', hp.pres.n).nombre.toLowerCase() : 'sin aplicar'));
      t.closest('.pres').classList.toggle('pres--on', hp.pres.on);
      guardar(); refrescar(); return;
    }
    if (t.dataset.ecampo === 'raiz') {
      var er = dato(c, t.closest('[data-e]').dataset.e), nr = t.value && dato(c, t.value);
      anotar(c, '«' + (er.titulo || 'dato') + '»: ' + (nr ? 'condicionado a ' + etiqueta(c, nr) : 'sin raíz'));
      if (nr) er.raiz = nr.id; else delete er.raiz;
      guardar(); pintar(); return;
    }
    if (t.dataset.ecampo === 'cert') {
      var ec = dato(c, t.closest('[data-e]').dataset.e);
      anotar(c, 'Certeza de «' + (ec.titulo || 'dato') + '»: ' + ESCALAS.nivel('certeza', ec.cert || 'cierto').nombre + ' → ' + ESCALAS.nivel('certeza', t.value).nombre);
      if (t.value === 'cierto') delete ec.cert; else ec.cert = t.value;
      guardar(); refrescar(); return;
    }
    if (t.dataset.ecampo === 'dep') {
      var e = dato(c, t.closest('[data-e]').dataset.e);
      anotar(c, 'Independencia de «' + (e.titulo || 'dato') + '»: ' + ESCALAS.nivel('dependencia', e.dep || 'ind').nombre + ' → ' + ESCALAS.nivel('dependencia', t.value).nombre);
      e.dep = t.value; guardar(); refrescar();
    }
  });

  /* ── Enlace del caso ────────────────────────────────────────────────
     Sincronizar sin cuenta: el caso entero (notas, sello, bitácora) viaja
     comprimido en la dirección. Al abrirlo en otro dispositivo, si el caso ya
     está, se ofrece reemplazarlo y lo de allá queda como versión. */
  function aB64url(bytes) {
    var s = '';
    for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function comprimir(texto) {
    return new Response(new Blob([texto]).stream().pipeThrough(new CompressionStream('deflate-raw')))
      .arrayBuffer().then(function (b) { return aB64url(new Uint8Array(b)); });
  }
  /* Entrada no confiable: se corta a 2 MB descomprimidos (un enlace chico puede inflarse mucho). */
  function descomprimir(t) {
    var bin = atob(t.replace(/-/g, '+').replace(/_/g, '/'));
    var bytes = Uint8Array.from(bin, function (ch) { return ch.charCodeAt(0); });
    var lector = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
    var partes = [], total = 0;
    return (function leer() {
      return lector.read().then(function (r) {
        if (r.done) return new Blob(partes).text();
        total += r.value.length;
        if (total > 2e6) { lector.cancel(); throw new Error('grande'); }
        partes.push(r.value);
        return leer();
      });
    })();
  }

  function copiarEnlace(c) {
    comprimir(JSON.stringify(c)).then(function (z) {
      var url = location.href.split('#')[0] + '#taller?z=' + z;
      var listo = function () {
        pedir({ titulo: 'Enlace copiado', texto: 'Abrilo en otro dispositivo para llevarte «' + (c.titulo || 'Sin título') + '» tal como está, con sus notas' + (c.sellado ? ' y su sello' : '') + '. Si allá ya lo tenés, se ofrece reemplazarlo.' });
      };
      if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(url).then(listo, function () { manual(url); });
      manual(url);
    }).catch(function () {
      pedir({ titulo: 'No se pudo armar el enlace', texto: 'Este navegador no comprime. Usá «Exportar como archivo».' });
    });
    function manual(url) {
      pedir({ titulo: 'Copiá el enlace', cuerpo: '<input class="dlg__url" readonly value="' + esc(url) + '" onfocus="this.select()" aria-label="Enlace del caso">' });
    }
  }

  function recibir(x, idDato) {
    var abrir = function () {
      estado.actual = x.id;
      ui.sel = idDato && dato(x, idDato) ? idDato : null; ui.tab = 'ev'; ui.pagina = null;
      guardar(); pintar();
    };
    var ya = estado.casos.filter(function (c) { return c.id === x.id; })[0];
    if (!ya) { estado.casos.push(x); return abrir(); }
    if (JSON.stringify(sanear(ya)) === JSON.stringify(x)) { x = ya; return abrir(); }
    estado.actual = ya.id; pintar();
    pedir({ titulo: '¿Reemplazar «' + (ya.titulo || 'Sin título') + '»?', texto: 'Ya tenés este caso en este navegador, con otros valores. El del enlace lo reemplaza; el de acá queda en «Versiones anteriores».', aceptar: 'Reemplazar' }, function () {
      versionar(ya);
      estado.casos[estado.casos.indexOf(ya)] = x;
      abrir();
    });
  }

  /* ── Exportar / importar ────────────────────────────────────────── */

  function nombreArchivo(c) {
    return (c.titulo || 'caso').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'caso';
  }
  function descargar(texto, nombre, tipo) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([texto], { type: tipo }));
    a.download = nombre;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }
  function exportar(c) { descargar(JSON.stringify(c, null, 2), nombreArchivo(c) + '.statera.json', 'application/json'); }

  /* ── Informe ─────────────────────────────────────────────────────────
     Lo que se entrega a otro: hipótesis, cada dato con sus pesos y su nota,
     y el resultado. Dos salidas del mismo recorrido: Markdown y una hoja
     para imprimir (o guardar como PDF desde el diálogo del navegador).
     Sellado, el informe no trae nada derivado: ni posterior ni fuerzas. */
  function razonTxt(c, r, a, b) {
    var d = document.createElement('div'); d.innerHTML = razon(c, r, a, b);
    return 'Razón ' + $('.razon__v', d).textContent + '. ' + $('.razon__d', d).textContent;
  }
  function depTxt(e) { return (e.dep || 'ind') === 'ind' ? '' : ESCALAS.nivel('dependencia', e.dep).nombre; }
  function lecturasTxt(c, e) {
    return (c.lecturas || []).filter(function (l) { return l.lik && l.lik[e.id] && Object.keys(l.lik[e.id]).length; }).map(function (l) {
      return 'Lectura de ' + (l.nombre || 'sin nombre') + ': ' + c.hipotesis.map(function (h) { var en = likDe(c, e, h, l); return h.nombre + ' ' + (en ? nivelTxt(en, 'expectativa').toLowerCase() : '—'); }).join(', ') + '.';
    });
  }
  function auxTxt(h) {
    return (h.aux || []).map(function (a) {
      return ' Auxiliar «' + (a.nombre || 'sin nombre') + '»: P(A | H) ' + nivelTxt(a.prior, 'credencia').toLowerCase() +
        (a.antes === 'si' ? ', la teoría ya la pedía' : a.antes === 'no' ? ', ad hoc (sólo la motiva el dato)' : '') + ((a.nota || '').trim() ? ', «' + a.nota.trim() + '»' : '') + '.';
    }).join('');
  }
  function presTxt(h) {
    var n = h.pres && ESCALAS.nivel('presuncion', h.pres.n);
    if (!n) return '';
    return ' Presunción ' + (h.pres.on ? 'activa' : 'declarada, sin aplicar') + ': ' + n.nombre.toLowerCase() + ' (×' + n.f + ')' + ((h.pres.nota || '').trim() ? ', «' + h.pres.nota.trim() + '»' : '') + '.';
  }
  function certTxt(e) { var n = ESCALAS.nivel('certeza', e.cert); return n && n.c < 1 ? n.nombre : ''; }
  function fuerzaTxt(c, it) {
    if (it.favorece < 0) return 'No discrimina: todas las hipótesis lo esperan igual.';
    return 'Favorece a ' + c.hipotesis[it.favorece].nombre + ' frente a ' + c.hipotesis[it.desfavorece].nombre + ' ' + factorTxt(it.factor) + ' (' + it.fuerza.nombre.toLowerCase() + ').';
  }
  /* Cada nota en una línea: fecha, texto y referencia. */
  function notasTxt(e) {
    return (e.notas || []).slice().sort(function (a, b) { return a.t < b.t ? -1 : 1; }).map(function (n) {
      var r = n.ref && ((n.ref.cita || '').trim() || urlOk(n.ref.url)) ? ' [' + [(n.ref.cita || '').trim(), urlOk(n.ref.url) ? n.ref.url : ''].filter(Boolean).join(', ') + ']' : '';
      return fechaNota(n.t) + ': ' + (n.texto || '').trim().replace(/\n/g, '\n  ') + r; // lo de adentro de la nota, sangrado bajo ella
    });
  }
  function cabInforme(c) {
    return 'Statera · ' + new Date().toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' }) + ' · ' +
      c.hipotesis.length + ' hipótesis, ' + c.evidencia.length + ' datos' + (oculto(c) ? ' · resultado sellado' : '');
  }

  function informeMd(c) {
    var r = Bayes.calcular(c), sell = oculto(c), H = c.hipotesis;
    var celda = function (t) { return String(t || '').replace(/\|/g, '\\|').replace(/\n+/g, ' '); };
    var L = ['# ' + (c.titulo || 'Sin título'), ''];
    if (c.desc) L.push(c.desc, '');
    L.push('*' + cabInforme(c) + '*', '');
    if (!sell) {
      var orden = r.post.map(function (x, i) { return i; }).sort(function (a, b) { return r.post[b].p - r.post[a].p; });
      L.push('## Resultado', '', '| Hipótesis | Prior | Posterior | Nivel |', '|---|---:|---:|---|');
      orden.forEach(function (i) {
        var x = r.post[i];
        L.push('| ' + celda(H[i].nombre) + ' | ' + pct(r.priors[i]) + ' | ' + pct(x.p) + (x.hi - x.lo > 0.005 ? ' (banda ' + pct(x.lo) + ' – ' + pct(x.hi) + ')' : '') + ' | ' + x.nivel.nombre + ' |');
      });
      if (orden.length > 1) L.push('', razonTxt(c, r, orden[0], orden[1]));
      L.push('');
    }
    L.push('## Hipótesis', '');
    H.forEach(function (h) { L.push('- **' + h.nombre + '**' + (h.desc ? ': ' + h.desc : '') + ' Prior: ' + nivelTxt(h.prior, 'credencia') + '.' + presTxt(h) + auxTxt(h)); });
    L.push('', '## Evidencia', '');
    c.evidencia.forEach(function (e, k) {
      L.push('### E' + (k + 1) + '. ' + (e.titulo || 'Sin título'), '', '| Hipótesis | Expectativa |', '|---|---|');
      H.forEach(function (h) {
        var xi = Bayes.auxDe(e, h);
        L.push('| ' + celda(h.nombre) + ' | ' + nivelTxt(e.lik && e.lik[h.id], 'expectativa') + (xi ? '; con «' + celda(xi.a.nombre) + '»: ' + nivelTxt(xi.lik, 'expectativa') : '') + ' |');
      });
      lecturasTxt(c, e).forEach(function (t) { L.push('*' + t + '*'); });
      L.push('');
      var meta = [raizDe(c, e) ? 'Condicionado a ' + etiqueta(c, raizDe(c, e)) : depTxt(e), certTxt(e) ? 'Certeza del dato: ' + certTxt(e).toLowerCase() : '', sell ? '' : fuerzaTxt(c, r.items[k])].filter(Boolean).join(' · ');
      if (meta) L.push('*' + meta + '*', '');
      if ((e.desc || '').trim()) L.push('*' + e.desc.trim() + '*', '');
      var ns = notasTxt(e);
      L.push(ns.length ? 'Notas:\n\n' + ns.map(function (f) { return '- ' + f; }).join('\n') : '*Sin notas.*', '');
    });
    if (c.revelado && (c.bitacora || []).length) {
      L.push('## Bitácora', '', 'Revelado el ' + fecha(c.revelado.t) + '. Ajustes posteriores:', '');
      c.bitacora.forEach(function (b) { L.push('- ' + fecha(b.t) + ': ' + b.texto); });
      L.push('');
    }
    return L.join('\n');
  }

  function informeHtml(c, op) {
    op = op || OP_TODO;
    var r = Bayes.calcular(c), sell = oculto(c), H = c.hipotesis;
    var punto = function (h) { return '<i style="background:' + h.color + '"></i>'; };
    var res = '';
    if (!sell) {
      var orden = r.post.map(function (x, i) { return i; }).sort(function (a, b) { return r.post[b].p - r.post[a].p; });
      var D = declaracion(c, r);
      res = (op.decl ? '<section class="inf__decl"><p class="inf__et">' + esc(D.et) + '</p><p class="inf__gana" style="color:' + D.color + '">' + esc(D.nombre) + '</p><p class="inf__dtxt">' + esc(D.txt) + '</p></section>' : '') +
        (op.prior ? '<div class="inf__prior"><span>Prior</span>' + barraInf(r.priors, H, true) + '</div>' : '') +
        barraInf(r.post.map(function (x) { return x.p; }), H) +
        '<div class="inf__eje"><span>0</span><span>25</span><span>50</span><span>75</span><span>100 %</span></div>' +
        (op.matriz ? matrizInf(c, r, op) : '') +
        '<h2>Resultado</h2><table class="inf__res"><thead><tr><th>Hipótesis</th><th class="n">Prior</th><th class="n">Posterior</th><th></th></tr></thead><tbody>' +
        orden.map(function (i) {
          var x = r.post[i];
          return '<tr><td>' + punto(H[i]) + esc(H[i].nombre) + '<small>' + esc(x.nivel.nombre) + (x.hi - x.lo > 0.005 ? ' · banda ' + pct(x.lo) + ' – ' + pct(x.hi) : '') + '</small></td>' +
            '<td class="n">' + pct(r.priors[i]) + '</td><td class="n">' + pct(x.p) + '</td>' +
            '<td class="inf__pista"><span style="width:' + (x.p * 100) + '%;background:' + H[i].color + '"></span></td></tr>';
        }).join('') + '</tbody></table>' +
        (orden.length > 1 ? '<p class="inf__razon">' + esc(razonTxt(c, r, orden[0], orden[1])) + '</p>' : '');
    }
    if (sell && op.matriz) res = matrizInf(c, r, op);
    return '<header><p class="inf__cab">' + esc(cabInforme(c)) + '</p><h1>' + esc(c.titulo || 'Sin título') + '</h1>' +
      (c.desc && op.desc ? '<p class="inf__desc">' + esc(c.desc) + '</p>' : '') + '</header>' + res +
      (op.detalle ? detalleInf(c, r, sell, punto) : '');
  }
  function detalleInf(c, r, sell, punto) {
    var H = c.hipotesis;
    return '<h2>Hipótesis</h2><ul class="inf__hips">' + H.map(function (h) {
        return '<li>' + punto(h) + '<b>' + esc(h.nombre) + '</b>' + (h.desc ? ': ' + esc(h.desc) : '') + ' <small>Prior: ' + esc(nivelTxt(h.prior, 'credencia')) + '.' + esc(presTxt(h) + auxTxt(h)) + '</small></li>';
      }).join('') + '</ul>' +
      '<h2>Evidencia</h2>' + c.evidencia.map(function (e, k) {
        var meta = [raizDe(c, e) ? 'Condicionado a ' + etiqueta(c, raizDe(c, e)) : depTxt(e), certTxt(e) ? 'Certeza del dato: ' + certTxt(e).toLowerCase() : '', sell ? '' : fuerzaTxt(c, r.items[k])].filter(Boolean).join(' · ');
        return '<section class="inf__ev"><h3><span>E' + (k + 1) + '</span> ' + esc(e.titulo || 'Sin título') + '</h3>' +
          '<p class="inf__pesos">' + H.map(function (h) {
            var xi = Bayes.auxDe(e, h);
            return '<span>' + punto(h) + esc(h.nombre) + ': <b>' + esc(nivelTxt(e.lik && e.lik[h.id], 'expectativa')) + '</b>' + (xi ? '; con «' + esc(xi.a.nombre) + '»: <b>' + esc(nivelTxt(xi.lik, 'expectativa')) + '</b>' : '') + '</span>';
          }).join('') + '</p>' +
          lecturasTxt(c, e).map(function (t) { return '<p class="inf__meta">' + esc(t) + '</p>'; }).join('') +
          (meta ? '<p class="inf__meta">' + esc(meta) + '</p>' : '') +
          ((e.desc || '').trim() ? '<p class="inf__meta">' + esc(e.desc.trim()) + '</p>' : '') +
          (notasTxt(e).length ? '<ul class="inf__fuentes">' + notasTxt(e).map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>' : '<p class="inf__nota"><em>Sin notas.</em></p>') + '</section>';
      }).join('') +
      (c.revelado && (c.bitacora || []).length ? '<h2>Bitácora</h2><p>Revelado el ' + fecha(c.revelado.t) + '. Ajustes posteriores:</p><ul>' +
        c.bitacora.map(function (b) { return '<li>' + fecha(b.t) + ': ' + esc(b.texto) + '</li>'; }).join('') + '</ul>' : '');
  }

  /* Barra apilada para el papel: cada tramo con su porcentaje y, si cabe, su nombre. */
  function barraInf(ps, H, fina) {
    return '<div class="inf__barra' + (fina ? ' inf__barra--fina' : '') + '">' + ps.map(function (p, i) {
      return '<span style="flex-grow:' + Math.max(p, 0.0001) + ';background:' + H[i].color + '">' +
        (!fina && p >= 0.08 ? '<b>' + esc(pct(p)) + '</b>' : '') + (!fina && p >= 0.18 ? '<small>' + esc(H[i].nombre) + '</small>' : '') + '</span>';
    }).join('') + '</div>';
  }
  function pE(e, h) { return Bayes.valor(e.lik && e.lik[h.id], 'expectativa').p; }
  function alfa(hex, a) { var n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')'; }
  /* La evidencia como matriz: un dato por fila, P(dato | hipótesis) por columna. */
  function matrizInf(c, r, op) {
    var H = c.hipotesis, sell = oculto(c), fz = op.fuerza && !sell;
    if (!c.evidencia.length) return '';
    return '<h2>La evidencia</h2><table class="inf__matriz"><thead><tr><th>Dato</th>' +
      H.map(function (h) { return '<th><i style="background:' + h.color + '"></i>' + esc(h.nombre) + '</th>'; }).join('') + (fz ? '<th>Fuerza</th>' : '') + '</tr></thead><tbody>' +
      c.evidencia.map(function (e, k) {
        var it = r.items[k];
        return '<tr><td><span>E' + (k + 1) + '</span> ' + esc(e.titulo || 'Sin título') + '</td>' +
          H.map(function (h) { var p = pE(e, h); return '<td class="n" style="background:' + alfa(h.color, 0.12 + 0.7 * p) + '">' + esc(pct(p)) + '</td>'; }).join('') +
          (fz ? '<td class="f">' + (it.favorece < 0 ? 'nula' : '<i style="background:' + H[it.favorece].color + '"></i>' + esc(factorTxt(it.factor)) + ' <small>' + esc(it.fuerza.nombre.toLowerCase()) + '</small>') + '</td>' : '') + '</tr>';
      }).join('') + '</tbody></table><p class="inf__meta">Cada celda: qué tan esperable es el dato si esa hipótesis fuera verdadera.' + (fz ? ' Fuerza: el factor de Bayes entre la hipótesis que más lo espera y la que menos.' : '') + '</p>';
  }

  function imprimir(c, op) {
    var d = document.createElement('article');
    d.className = 'informe';
    d.innerHTML = informeHtml(c, op);
    document.body.appendChild(d);
    var titulo = document.title;
    document.title = c.titulo || 'Informe'; // es el nombre que propone «Guardar como PDF»
    window.addEventListener('afterprint', function fin() {
      window.removeEventListener('afterprint', fin);
      d.remove(); document.title = titulo;
    });
    window.print();
  }

  /* ── Compartir: imagen y PDF ─────────────────────────────────────
     Qué entra se elige con fichas. La imagen se dibuja en un canvas con la
     estética de la página: carbón, rúbrica, Cormorant para el texto y Geist
     fino para las cifras. Sellado no hay imagen: sólo el informe, sin derivados. */
  var OP_TODO = { decl: true, prior: true, matriz: true, fuerza: true, desc: true, detalle: true };
  var COMPARTIR = [['decl', 'Declaración'], ['razon', 'Razón'], ['prior', 'Prior'], ['matriz', 'Matriz'], ['fuerza', 'Fuerza'], ['desc', 'Descripción'], ['detalle', 'Detalle (PDF)']];

  /* Lo que se ve en la barra, dicho en una frase: quién va ganando y por cuánto. */
  function declaracion(c, r) {
    var H = c.hipotesis, o = r.post.map(function (x, i) { return i; }).sort(function (a, b) { return r.post[b].p - r.post[a].p; });
    var a = o[0], b = o[1], pa = r.post[a].p, pb = b == null ? 0 : r.post[b].p;
    // a menos de un punto, empate: entre todas las que estén ahí
    var emp = o.filter(function (i) { return pa - r.post[i].p < 0.01; });
    if (emp.length > 1) {
      var ns = emp.map(function (i) { return H[i].nombre; });
      return { et: 'Empate', nombre: ns.slice(0, -1).join(', ') + ' y ' + ns[ns.length - 1], color: '#F6F6F2',
        txt: 'Con lo cargado, ' + (emp.length === 2 ? 'las dos quedan' : 'las ' + emp.length + ' quedan') + ' en torno a ' + pct(pa) + ': la evidencia no las separa.' };
    }
    var veces = pa / pb;
    return {
      et: pa > 0.5 ? 'Sale ganando' : 'Va adelante, sin mayoría', nombre: H[a].nombre, color: H[a].color,
      txt: r.post[a].nivel.nombre + ' (' + pct(pa) + ') dado lo cargado.' + (b == null ? '' :
        ' Le sigue «' + H[b].nombre + '», con ' + pct(pb) + '; la ventaja es de ' + (veces >= 1000 ? 'más de mil' : veces.toLocaleString('es', { maximumFractionDigits: veces < 10 ? 1 : 0 })) + ' a 1.')
    };
  }

  // la matriz se reparte en varias imágenes: cada una lleva hasta POR_IMAGEN datos
  var POR_IMAGEN = 20;
  function imagenesCaso(c, op) { return op.matriz ? Math.max(1, Math.ceil(c.evidencia.length / POR_IMAGEN)) : 1; }
  function lienzoCaso(c, op, pag) {
    pag = pag || 0;
    var n = imagenesCaso(c, op);
    var r = Bayes.calcular(c), H = c.hipotesis, W = 1080, P = 64, ancho = W - 2 * P, S = 2;
    var K = { bg: '#161718', hondo: '#111213', tx: '#F6F6F2', tx2: '#B9B8B1', tx3: '#908F89', tx4: '#5E5E58', rub: '#B4553E', rub2: '#D08268', tinta: '#26221F', linea: 'rgba(246,246,242,.09)' };
    var DI = '"Cormorant Garamond", Georgia, serif', DA = 'Geist, system-ui, sans-serif', CU = '"EB Garamond", Georgia, serif';
    function dibujar(ctx) {
      var y = P;
      var lineas = function (t, max) {
        var out = [], l = '';
        String(t).split(/\s+/).forEach(function (w) { var k = l ? l + ' ' + w : w; if (ctx.measureText(k).width > max && l) { out.push(l); l = w; } else l = k; });
        if (l) out.push(l); return out;
      };
      var cortar = function (t, max) { t = String(t); if (ctx.measureText(t).width <= max) return t; while (t.length > 1 && ctx.measureText(t + '…').width > max) t = t.slice(0, -1); return t + '…'; };
      var escribir = function (t, f, color, alto, x, alin) { ctx.font = f; ctx.fillStyle = color; ctx.textAlign = alin || 'left'; ctx.fillText(t, x == null ? P : x, y + (alto || 0)); ctx.textAlign = 'left'; };
      var parrafo = function (t, f, color, alto, max) { ctx.font = f; ctx.fillStyle = color; lineas(t, max || ancho).forEach(function (l) { y += alto; ctx.fillText(l, P, y); }); };
      var versal = function (t, color, x, alin) { ctx.letterSpacing = '3px'; escribir(String(t).toUpperCase(), '500 14px ' + DA, color, 0, x, alin); ctx.letterSpacing = '0px'; };
      var caja = function (x, yy, w, h, rad, color) { ctx.fillStyle = color; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, yy, w, h, rad); else ctx.rect(x, yy, w, h); ctx.fill(); };
      var apilada = function (ps, yy, h, gap) {
        var x = P, usable = ancho - gap * (ps.length - 1), tramos = [];
        ctx.save(); ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(P, yy, ancho, h, 4); else ctx.rect(P, yy, ancho, h); ctx.clip();
        ctx.fillStyle = K.hondo; ctx.fillRect(P, yy, ancho, h);
        ps.forEach(function (p, i) { var w = Math.max(usable * p, 2); ctx.fillStyle = H[i].color; ctx.fillRect(x, yy, w, h); tramos.push({ x: x, w: w, p: p, i: i }); x += w + gap; });
        ctx.restore(); return tramos;
      };
      ctx.fillStyle = K.bg; ctx.fillRect(0, 0, W, 99999);

      y += 14; versal('Statera · balanza bayesiana', K.rub2);
      escribir(new Date().toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' }), '400 16px ' + DA, K.tx3, 0, W - P, 'right');
      y += 12; parrafo(c.titulo || 'Sin título', '500 54px ' + DI, K.tx, 60);
      if (!pag) {
      if (op.desc && (c.desc || '').trim()) { y += 8; parrafo(c.desc.trim(), 'italic 400 24px ' + CU, K.tx2, 34); }

      // la razón entre las dos primeras, como en la página: junto al nombre si hay declaración, si no en su renglón
      var o2 = r.post.map(function (x, i) { return i; }).sort(function (a, b) { return r.post[b].p - r.post[a].p; });
      var razonV = op.razon && H.length > 1 ? Bayes.odds(r.post[o2[0]].p, r.post[o2[1]].p) : '', razonW = 0;
      if (razonV) { ctx.font = '300 64px ' + DA; razonW = ctx.measureText(razonV).width + 32; }
      if (op.decl) {
        var D = declaracion(c, r);
        y += 56; versal(D.et, K.rub2);
        if (razonV) { versal('Frente a ' + H[o2[1]].nombre, K.tx4, W - P, 'right'); escribir(razonV, '300 64px ' + DA, K.tx, 68 + 6 - 8, W - P, 'right'); }
        y += 6; parrafo(D.nombre, '600 64px ' + DI, D.color, 68, ancho - razonW);
        y += 6; parrafo(D.txt, '400 26px ' + CU, K.tx2, 36);
      }
      else if (razonV) {
        y += 44; versal('Razón · ' + H[o2[0]].nombre + ' frente a ' + H[o2[1]].nombre, K.tx4);
        escribir(razonV, '300 56px ' + DA, K.tx, 62); y += 62;
      }
      if (op.prior) {
        y += 44; versal('Prior', K.tx4);
        y += 12; apilada(r.priors, y, 12, 2); y += 12;
      }
      // la barra grande, como en la página
      y += op.prior ? 18 : 44;
      var alto = 150, tramos = apilada(r.post.map(function (x) { return x.p; }), y, alto, 3), sinNombre = [];
      tramos.forEach(function (t) {
        var x = r.post[t.i], hueco = t.w - 36, n;
        ctx.font = '300 64px ' + DA; var grande = ctx.measureText(pct(t.p)).width <= hueco;
        ctx.font = '300 30px ' + DA; var chico = ctx.measureText(pct(t.p)).width <= hueco;
        if (grande) escribir(pct(t.p), '300 64px ' + DA, K.tinta, 72, t.x + 18);
        else if (chico) escribir(pct(t.p), '300 30px ' + DA, K.tinta, 44, t.x + 18);
        ctx.font = '600 26px ' + DI; n = H[t.i].nombre;
        if (hueco > 90 && grande) escribir(cortar(n, hueco), '600 26px ' + DI, K.tinta, 110, t.x + 18); else sinNombre.push(t);
        ctx.font = 'italic 400 19px ' + CU;
        if (hueco > 150 && grande) escribir(cortar(x.nivel.nombre, hueco), 'italic 400 19px ' + CU, K.tinta, 136, t.x + 18);
      });
      ctx.fillStyle = 'rgba(17,18,19,.28)';
      [0.25, 0.5, 0.75].forEach(function (f) { ctx.fillRect(P + ancho * f, y, 1, alto); });
      y += alto + 24;
      ['0', '25', '50', '75', '100 %'].forEach(function (t, i) { escribir(t, '400 15px ' + DA, K.tx4, 0, P + ancho * i / 4, i === 0 ? 'left' : i === 4 ? 'right' : 'center'); });
      // lo que no cupo en su tramo, en la leyenda
      if (sinNombre.length) {
        y += 22; var lx = P;
        sinNombre.forEach(function (t) {
          ctx.font = '500 21px ' + DI; var et = H[t.i].nombre, w1 = ctx.measureText(et).width; ctx.font = '300 19px ' + DA; var w2 = ctx.measureText(pct(t.p)).width;
          if (lx + 22 + w1 + 10 + w2 > W - P && lx > P) { lx = P; y += 34; }
          caja(lx, y + 12, 11, 11, 6, H[t.i].color);
          escribir(et, '500 21px ' + DI, K.tx2, 22, lx + 20); escribir(pct(t.p), '300 19px ' + DA, K.tx, 22, lx + 28 + w1);
          lx += 28 + w1 + w2 + 32;
        });
        y += 22;
      }
      }

      if (op.matriz && c.evidencia.length) {
        var fw = op.fuerza ? 190 : 0, cw = Math.min(120, Math.max(70, (ancho - 330 - fw) / H.length)), lw = ancho - fw - cw * H.length, rh = 48, desde = pag * POR_IMAGEN;
        y += pag ? 40 : 60; versal(n > 1 ? 'La evidencia · ' + (desde + 1) + '–' + Math.min(desde + POR_IMAGEN, c.evidencia.length) + ' de ' + c.evidencia.length : 'La evidencia', K.rub2); escribir('P(dato | hipótesis)', 'italic 400 18px ' + CU, K.tx3, 0, W - P, 'right');
        y += 22;
        H.forEach(function (h, j) {
          var cx = P + lw + cw * j;
          caja(cx + 6, y + 30, cw - 12, 3, 1, h.color);
          ctx.font = '600 19px ' + DI; escribir(cortar(h.nombre, cw - 10), '600 19px ' + DI, K.tx2, 22, cx + cw / 2, 'center');
        });
        if (fw) { ctx.letterSpacing = '2px'; escribir('FUERZA', '500 12px ' + DA, K.tx4, 22, P + lw + cw * H.length + 16); ctx.letterSpacing = '0px'; }
        y += 38;
        c.evidencia.slice(desde, desde + POR_IMAGEN).forEach(function (e, k) {
          k += desde;
          ctx.fillStyle = K.linea; ctx.fillRect(P, y, ancho, 1);
          escribir('E' + (k + 1), '400 15px ' + DA, K.rub2, 30);
          ctx.font = '400 21px ' + CU; escribir(cortar(e.titulo || 'Sin título', lw - 64), '400 21px ' + CU, K.tx, 31, P + 46);
          H.forEach(function (h, j) {
            var p = pE(e, h), cx = P + lw + cw * j;
            ctx.globalAlpha = 0.14 + 0.72 * p; caja(cx + 5, y + 6, cw - 10, rh - 12, 3, h.color); ctx.globalAlpha = 1;
            escribir(pct(p), '300 18px ' + DA, p > 0.45 ? K.tinta : K.tx, 30, cx + cw / 2, 'center');
          });
          if (fw) {
            var it = r.items[k], fx = P + lw + cw * H.length + 16;
            if (it.favorece < 0) escribir('nula', 'italic 400 19px ' + CU, K.tx4, 30, fx);
            else {
              caja(fx, y + 19, 10, 10, 5, H[it.favorece].color);
              ctx.font = '400 18px ' + DA; var ft = factorTxt(it.factor), fwid = ctx.measureText(ft).width;
              escribir(ft, '400 18px ' + DA, K.tx, 30, fx + 18);
              ctx.font = 'italic 400 18px ' + CU; escribir(cortar(it.fuerza.nombre.toLowerCase(), fw - fwid - 34), 'italic 400 18px ' + CU, K.tx3, 30, fx + 26 + fwid);
            }
          }
          y += rh;
        });
      }

      y += 52; ctx.fillStyle = 'rgba(180,85,62,.35)'; ctx.fillRect(P, y, ancho, 1);
      y += 34; escribir('bayesian-app.vercel.app', '400 16px ' + DA, K.tx3);
      escribir(H.length + ' hipótesis · ' + c.evidencia.length + ' datos' + (n > 1 ? ' · imagen ' + (pag + 1) + ' de ' + n : ''), '400 16px ' + DA, K.tx4, 0, W - P, 'right');
      return y + P - 20;
    }
    var m = document.createElement('canvas').getContext('2d'), alto_ = Math.ceil(dibujar(m));
    var cv = document.createElement('canvas'); cv.width = W * S; cv.height = alto_ * S;
    var ctx = cv.getContext('2d'); ctx.scale(S, S); ctx.beginPath(); ctx.rect(0, 0, W, alto_); ctx.clip(); dibujar(ctx);
    return cv;
  }
  // las fuentes de la página tienen que estar cargadas antes de dibujar
  function fuentesListas() {
    if (!document.fonts) return Promise.resolve();
    return Promise.all(['500 54px "Cormorant Garamond"', '600 64px "Cormorant Garamond"', '400 26px "EB Garamond"', 'italic 400 24px "EB Garamond"', '300 64px Geist', '400 16px Geist', '500 14px Geist']
      .map(function (f) { return document.fonts.load(f).catch(function () {}); }));
  }

  function dialogoCompartir(c) {
    var op = ui.compartir || (ui.compartir = { decl: true, razon: true, prior: true, matriz: true, fuerza: true, desc: false, detalle: true });
    var sell = oculto(c);
    var partes = COMPARTIR.filter(function (x) { return !sell || x[0] === 'matriz' || x[0] === 'desc' || x[0] === 'detalle'; });
    pedir({
      titulo: 'Compartir el resultado',
      texto: sell ? 'El caso está sellado: la imagen necesita el resultado, así que queda el informe, sin nada derivado.' :
        'Elegí qué entra. La imagen es para compartir rápido; el informe PDF puede llevar además las hipótesis, las notas y la bitácora.',
      cuerpo: '<div class="chips comp__ops" role="group" aria-label="Qué incluir">' + partes.map(function (x) {
          return '<button type="button" class="chip' + (op[x[0]] ? ' on' : '') + '" aria-pressed="' + !!op[x[0]] + '" data-op="' + x[0] + '">' + x[1] + '</button>';
        }).join('') + '</div>' +
        (sell ? '' : '<div class="comp__marco"><div class="comp__vista" data-lenis-prevent><img alt="Vista previa de la imagen"></div>' +
          '<div class="comp__pag"><button type="button" class="btn comp__ir" data-ir="-1" aria-label="Imagen anterior">‹</button><span aria-live="polite"></span>' +
          '<button type="button" class="btn comp__ir" data-ir="1" aria-label="Imagen siguiente">›</button></div>' +
          '<button type="button" class="btn comp__ampliar">Ver completa</button></div>'),
      extra: sell ? [] : [['pdf', 'Informe PDF']],
      aceptar: sell ? 'Informe PDF' : 'Descargar imagen'
    }, function (v) {
      if (v === 'pdf' || sell) { imprimir(c, op); return; }
      // una descarga por imagen, separadas para que el navegador no descarte ninguna
      fuentesListas().then(function () {
        var n = imagenesCaso(c, op);
        for (var i = 0; i < n; i++) (function (i) {
          setTimeout(function () {
            lienzoCaso(c, op, i).toBlob(function (b) { descargar(b, nombreArchivo(c) + (n > 1 ? '-' + (i + 1) : '') + '.png', 'image/png'); });
          }, i * 400);
        })(i);
      });
    });
    var d = $$('dialog.dlg').pop(), img = $('.comp__vista img', d), pag = 0;
    var vista = function () {
      if (!img) return;
      var n = imagenesCaso(c, op); pag = Math.min(pag, n - 1);
      $('.comp__pag', d).hidden = n < 2;
      $('.comp__pag span', d).textContent = (pag + 1) + ' / ' + n;
      $('.dlg__acc [value=si]', d).textContent = n > 1 ? 'Descargar imágenes (' + n + ')' : 'Descargar imagen';
      fuentesListas().then(function () { img.src = lienzoCaso(c, op, pag).toDataURL('image/png'); $('.comp__vista', d).scrollTop = 0; });
    };
    d.addEventListener('click', function (ev) {
      var ir = ev.target.closest('[data-ir]');
      if (ir) { var n = imagenesCaso(c, op); pag = (pag + +ir.dataset.ir + n) % n; vista(); return; }
      if (ev.target.closest('.comp__ampliar')) {
        pedir({ titulo: 'La imagen completa', cuerpo: '<div class="comp__vista comp__full" data-lenis-prevent><img alt="La imagen completa" src="' + img.src + '"></div>', cerrar: 'Volver' });
        return;
      }
      var b = ev.target.closest('[data-op]'); if (!b) return;
      op[b.dataset.op] = !op[b.dataset.op];
      b.classList.toggle('on', op[b.dataset.op]); b.setAttribute('aria-pressed', op[b.dataset.op]);
      vista();
    });
    vista();
  }

  /* Un archivo de afuera es entrada no confiable: se valida la forma y se
     reconstruye cada campo, nunca se inserta tal cual. */
  function sanear(x) {
    if (!x || !Array.isArray(x.hipotesis) || !Array.isArray(x.evidencia) || x.hipotesis.length < 2) return null;
    var s = function (v, max) { return String(v == null ? '' : v).slice(0, max || 2000); };
    var ent = function (v) {
      if (!v || typeof v !== 'object') return null;
      if (v.v != null && isFinite(+v.v)) return { v: Math.min(1, Math.max(0, +v.v)) };
      if (typeof v.n === 'string') return typeof v.hasta === 'string' ? { n: s(v.n, 8), hasta: s(v.hasta, 8) } : { n: s(v.n, 8) };
      return null;
    };
    var color = function (v, i) { return /^#[0-9a-f]{6}$/i.test(v) ? v : CASOS.COLORES[i % CASOS.COLORES.length]; };
    var fechaOk = function (v) { return typeof v === 'string' && v.length < 40 && !isNaN(Date.parse(v)) ? v : null; };
    // los ids se conservan si son sanos y únicos: así un caso reconoce su copia y sus datos
    var usados = {};
    var idDe = function (v) {
      var id = typeof v === 'string' && /^[\w-]{1,40}$/.test(v) && !usados[v] ? v : uid();
      usados[id] = 1; return id;
    };
    var idCaso = idDe(x.id), mapa = {}, amapa = {};
    var hips = x.hipotesis.slice(0, 12).map(function (h, i) {
      var id = idDe(h && h.id); if (h && h.id != null) mapa[h.id] = id;
      var r = { id: id, nombre: s(h && h.nombre, 120), desc: s(h && h.desc, 600), prior: ent(h && h.prior), color: color(h && h.color, i) };
      if (h && h.pres && ESCALAS.nivel('presuncion', h.pres.n)) r.pres = { n: h.pres.n, on: h.pres.on === true, nota: s(h.pres.nota, 600) };
      var auxs = (h && Array.isArray(h.aux) ? h.aux : []).slice(0, 12).filter(function (a) { return a && typeof a === 'object'; }).map(function (a) {
        var nid = idDe(a.id); amapa[id + ':' + a.id] = nid;
        return { id: nid, nombre: s(a.nombre, 160), prior: ent(a.prior) || { n: 'c5' }, antes: a.antes === 'si' || a.antes === 'no' ? a.antes : '', nota: s(a.nota, 1200) };
      });
      if (auxs.length) r.aux = auxs;
      return r;
    });
    var evs = x.evidencia.slice(0, 500).map(function (e) {
      var lik = {};
      if (e && e.lik) Object.keys(e.lik).forEach(function (k) { if (mapa[k]) lik[mapa[k]] = ent(e.lik[k]); });
      var dep = ['ind', 'parc', 'red'].indexOf(e && e.dep) >= 0 ? e.dep : 'ind';
      var fs = (e && Array.isArray(e.fuentes) ? e.fuentes : []).slice(0, 40).filter(function (f) { return f && typeof f === 'object'; }).map(function (f) {
        var u = s(f.url, 600).trim();
        return { cita: s(f.cita, 600), lugar: s(f.lugar, 120), url: urlOk(u) ? u : '' };
      });
      var ns = (e && Array.isArray(e.notas) ? e.notas : []).slice(0, 200).filter(function (n) { return n && typeof n === 'object' && fechaOk(n.t); }).map(function (n) {
        var r0 = n.ref && typeof n.ref === 'object' ? { cita: s(n.ref.cita, 600), url: urlOk(s(n.ref.url, 600).trim()) ? s(n.ref.url, 600).trim() : '' } : null;
        var o = { id: idDe(n.id), t: n.t, texto: s(n.texto, 6000) };
        if (typeof n.html === 'string' && n.html) { o.html = limpiarHtml(n.html); o.texto = htmlATexto(o.html).slice(0, 6000); }
        if (r0 && (r0.cita || r0.url)) o.ref = r0;
        if (fechaOk(n.ed)) o.ed = n.ed;
        return o;
      });
      var r = { id: idDe(e && e.id), titulo: s(e && e.titulo, 300), desc: s(e && e.desc, 3000), notas: ns, lik: lik, dep: dep };
      if (e && typeof e.nota === 'string' && e.nota.trim()) r.nota = s(e.nota, 6000); // formato viejo: migra abajo
      if (e && ESCALAS.nivel('certeza', e.cert) && e.cert !== 'cierto') r.cert = e.cert;
      if (e && e.aux && typeof e.aux === 'object') Object.keys(e.aux).forEach(function (k) {
        var hid = mapa[k], u = e.aux[k], aid = hid && u && amapa[hid + ':' + u.a];
        if (aid) { r.aux = r.aux || {}; r.aux[hid] = { a: aid, lik: ent(u.lik) || { n: 'e4' } }; }
      });
      if (fs.length) r.fuentes = fs;
      return r;
    });
    // la raíz, con los ids nuevos; sin ciclos (se corta el lazo)
    var eid = {};
    x.evidencia.slice(0, 500).forEach(function (e, k) { if (e && e.id != null) eid[e.id] = evs[k].id; });
    x.evidencia.slice(0, 500).forEach(function (e, k) { if (e && eid[e.raiz] && eid[e.raiz] !== evs[k].id) evs[k].raiz = eid[e.raiz]; });
    evs.forEach(function (e) {
      var vistos = {}, p = e;
      while (p && p.raiz) {
        if (vistos[p.id]) { delete e.raiz; break; }
        vistos[p.id] = 1;
        p = evs.filter(function (y) { return y.id === p.raiz; })[0];
      }
    });
    var hid = {};
    x.hipotesis.slice(0, 12).forEach(function (h, i) { if (h && h.id != null) hid[h.id] = hips[i].id; });
    var lecs = (Array.isArray(x.lecturas) ? x.lecturas : []).slice(0, 20).filter(function (l) { return l && typeof l === 'object'; }).map(function (l) {
      var lik = {};
      if (l.lik && typeof l.lik === 'object') Object.keys(l.lik).forEach(function (k) {
        if (!eid[k] || !l.lik[k] || typeof l.lik[k] !== 'object') return;
        Object.keys(l.lik[k]).forEach(function (hk) { var en = hid[hk] && ent(l.lik[k][hk]); if (en) { lik[eid[k]] = lik[eid[k]] || {}; lik[eid[k]][hid[hk]] = en; } });
      });
      return { id: idDe(l.id), nombre: s(l.nombre, 120), escuela: s(l.escuela, 120), lik: lik };
    });
    var rv = x.revelado && fechaOk(x.revelado.t) ? { t: x.revelado.t, post: (Array.isArray(x.revelado.post) ? x.revelado.post : []).slice(0, 12).map(function (p) { return Math.min(1, Math.max(0, +p || 0)); }) } : null;
    var it = x.intuicion && x.intuicion.h != null && mapa[x.intuicion.h] ? { h: mapa[x.intuicion.h], n: s(x.intuicion.n, 8) } : null;
    var bit = (Array.isArray(x.bitacora) ? x.bitacora : []).slice(0, 200)
      .filter(function (b) { return b && fechaOk(b.t); }).map(function (b) { return { t: b.t, texto: s(b.texto, 400) }; });
    var pl = CASOS.plantillas.some(function (p) { return p.id === x.plantilla; }) ? x.plantilla : undefined;
    return migrarNotas({ id: idCaso, plantilla: pl, titulo: s(x.titulo, 200) || 'Caso importado', desc: s(x.desc, 3000), hipotesis: hips, evidencia: evs,
      sellado: !!x.sellado, revelado: rv, intuicion: it, bitacora: bit,
      lecturas: lecs.length ? lecs : undefined, desacuerdo: ['igual', 'propia'].indexOf(x.desacuerdo) >= 0 ? x.desacuerdo : undefined });
  }

  $('#importar').addEventListener('change', function () {
    var f = this.files[0]; if (!f) return;
    var rd = new FileReader();
    rd.onload = function () {
      try {
        var datos = JSON.parse(rd.result);
        var lista = (Array.isArray(datos) ? datos : [datos]).map(sanear).filter(Boolean);
        if (!lista.length) throw new Error('forma');
        // un archivo entra siempre como caso aparte, aunque sea copia de uno que ya está
        lista.forEach(function (c) { if (estado.casos.some(function (x) { return x.id === c.id; })) c.id = uid(); estado.casos.push(c); });
        estado.actual = lista[lista.length - 1].id;
        guardar(); location.hash = '#taller'; pintar();
      } catch (e) {
        pedir({ titulo: 'No se pudo importar', texto: 'El archivo no es un caso de Statera válido.' });
      }
    };
    rd.readAsText(f);
    this.value = '';
  });

  /* Todo desplegable flotante (plantillas, paleta) se acomoda dentro de la
     pantalla al abrirse: se alinea al lado que tenga lugar y nunca se sale. */
  document.addEventListener('toggle', function (ev) {
    var d = ev.target;
    if (!d.open || !d.matches || !d.matches('details.menu, details.paleta')) return;
    var pop = d.querySelector('.menu__lista, .paleta__grid');
    if (!pop) return;
    pop.style.left = '0'; pop.style.right = 'auto'; pop.style.maxWidth = 'calc(100vw - 16px)';
    var vw = document.documentElement.clientWidth, m = 8, rc = pop.getBoundingClientRect();
    if (rc.right > vw - m) {
      var anc = d.getBoundingClientRect();
      // primero: anclado a la derecha del botón; si tampoco entra, pegado al borde
      pop.style.left = 'auto'; pop.style.right = '0';
      rc = pop.getBoundingClientRect();
      if (rc.left < m) { pop.style.right = 'auto'; pop.style.left = (m - anc.left) + 'px'; }
    }
  }, true);

  CHICA.addEventListener('change', function () { ui.pagina = null; if (ui.vista === 'taller') pintar(); });
  window.addEventListener('hashchange', ruta);
  var porEnlace = (location.hash || '').indexOf('?') >= 0;
  ruta();
  // ponytail: sin recorrido automático bajo un navegador automatizado (las pruebas lo abren a mano)
  if (primeraVez && !porEnlace && !navigator.webdriver) setTimeout(abrirGuia, 700);

  // instalable y sin red; desde file:// no hay service worker y todo sigue igual
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }
})();
