/* El motor. Puro: recibe un caso y devuelve números, no toca el DOM.

   Modelo: hipótesis H1..Hn mutuamente excluyentes y exhaustivas, datos
   E1..Em condicionalmente independientes dada cada hipótesis, salvo lo que
   descuente su peso de dependencia d:

       P(Hi | E1..Em)  ∝  P(Hi) · Π_k P(Ek | Hi)^d_k

   Se calcula en logaritmos para que cien datos no se vayan a cero. */

var ESC = typeof ESCALAS !== 'undefined' ? ESCALAS : require('./escalas.js');

var Bayes = (function () {
  var MIN = 1e-9; // ponytail: una probabilidad 0 se trata como 1e-9; un 0 genuino refutaría la hipótesis sin vuelta

  function clamp(p) { return Math.min(1, Math.max(MIN, +p || 0)); }

  /* Una entrada es {n: clave de nivel} o {v: número}. Devuelve {p, lo, hi}.
     Con {n, hasta: otra clave}, un rango propio: «entre tal nivel y tal otro».
     El cálculo usa el punto medio y la banda va de un extremo al otro. */
  function valor(entrada, escala) {
    if (entrada && entrada.v != null && entrada.v !== '') {
      var p = clamp(entrada.v);
      return { p: p, lo: p, hi: p };
    }
    var nv = ESC.nivel(escala, entrada && entrada.n) ||
             ESC.nivel(escala, escala === 'credencia' ? 'c5' : 'e4');
    // Sólo lo inescrutable abre banda. La franja de un nivel común es redondeo
    // de la escala, no incertidumbre declarada: compuesta en el peor caso sobre
    // decenas de datos, cubriría siempre de 0 a 1 y no diría nada.
    var nh = entrada && entrada.hasta && ESC.nivel(escala, entrada.hasta);
    if (nh && nh.k !== nv.k && !nh.inescrutable && !nv.inescrutable) {
      var lo = Math.min(nv.p, nh.p), hi = Math.max(nv.p, nh.p);
      return { p: clamp((lo + hi) / 2), lo: clamp(lo), hi: clamp(hi), rango: true };
    }
    if (!nv.inescrutable) return { p: clamp(nv.p), lo: clamp(nv.p), hi: clamp(nv.p) };
    return { p: clamp(nv.p), lo: clamp(nv.lo), hi: clamp(nv.hi), inescrutable: true };
  }

  function pesoDep(k) {
    var d = ESC.nivel('dependencia', k);
    return d ? d.peso : 1;
  }

  /* exp-normalizar un vector de logaritmos */
  function normalizar(logs) {
    var m = Math.max.apply(null, logs);
    if (!isFinite(m)) return logs.map(function () { return 1 / logs.length; });
    var e = logs.map(function (l) { return Math.exp(l - m); });
    var s = e.reduce(function (a, b) { return a + b; }, 0);
    return e.map(function (x) { return x / s; });
  }

  function certeza(ev) {
    var n = ESC.nivel('certeza', ev.cert);
    return n ? n.c : 1;
  }

  /* Evidencia incierta (Jeffrey, en la forma de Field 1978; la «evidencia
     virtual» de Pearl): con certeza c del dato, lo que se observa no es E sino
     un indicio de E que lo hace c a 1−c más probable. Su verosimilitud bajo H es
     c·P(E|H) + (1−c)·(1−P(E|H)). Es un factor más del producto: conmuta, a
     diferencia de la regla de Jeffrey que fija P(E) a posteriori. */
  /* Auxiliar (VII.4): si el dato lo absorbe una auxiliar A de H, lo cargado en
     `lik` es P(E | H, ¬A) y en `aux[h].lik`, P(E | H, A). Por probabilidad total,
     P(E | H) = P(A|H)·P(E|H,A) + (1 − P(A|H))·P(E|H,¬A): la auxiliar cuesta su
     prior, fijado por lo que la teoría decía antes del dato. sinAux: una auxiliar
     (id) o todas (true) con P(A|H) = 0, para medir cuánto depende el resultado. */
  function auxDe(ev, h) {
    var x = ev.aux && ev.aux[h.id];
    var a = x && (h.aux || []).filter(function (y) { return y.id === x.a; })[0];
    return a ? { a: a, lik: x.lik } : null;
  }
  /* Varios evaluadores (VII.6). Cada lectura trae sus propios P(E | H). Modos:
     «propia»: sólo la del dueño del caso; «banda» (por defecto): su lectura en
     el centro y el desacuerdo ensancha la banda, en vez de llevar todo a 50 %;
     «igual»: peso igual (Matheson), media geométrica en la que cada escuela es
     una voz (diez de la misma escuela no son diez: VII.3). opts.lectura: el id
     de una lectura sola, o '' para la propia sola. */
  function lecturaDe(caso, id, ev, h) {
    var l = (caso.lecturas || []).filter(function (x) { return x.id === id; })[0];
    return l && l.lik && l.lik[ev.id] && l.lik[ev.id][h.id];
  }
  function baseLik(caso, ev, h, opts) {
    var propio = valor(ev.lik && ev.lik[h.id], 'expectativa');
    var ls = (caso && caso.lecturas) || [];
    if (!ls.length || !opts) return propio;
    if (opts.lectura != null) {
      if (opts.lectura === '') return propio;
      var en = lecturaDe(caso, opts.lectura, ev, h);
      return en ? valor(en, 'expectativa') : propio;
    }
    var modo = caso.desacuerdo || 'banda';
    if (modo === 'propia') return propio;
    var vs = [{ v: propio, voz: '\u0000' }];
    ls.forEach(function (l) {
      var en = l.lik && l.lik[ev.id] && l.lik[ev.id][h.id];
      if (en) vs.push({ v: valor(en, 'expectativa'), voz: (l.escuela || '').trim().toLowerCase() || l.id });
    });
    if (vs.length < 2) return propio;
    var p = propio.p;
    if (modo === 'igual') {
      var voces = {};
      vs.forEach(function (x) { (voces[x.voz] = voces[x.voz] || []).push(Math.log(x.v.p)); });
      var ms = Object.keys(voces).map(function (k) { return voces[k].reduce(function (a, b) { return a + b; }, 0) / voces[k].length; });
      p = Math.exp(ms.reduce(function (a, b) { return a + b; }, 0) / ms.length);
    }
    var lo = Math.min.apply(null, vs.map(function (x) { return x.v.lo; }).concat([p]));
    var hi = Math.max.apply(null, vs.map(function (x) { return x.v.hi; }).concat([p]));
    return { p: clamp(p), lo: clamp(lo), hi: clamp(hi), inescrutable: vs.some(function (x) { return x.v.inescrutable; }), rango: vs.some(function (x) { return x.v.rango; }), desacuerdo: hi / lo > 1.0001 };
  }

  function verosimilitud(ev, h, opts, caso) {
    var L = baseLik(caso, ev, h, opts || {}), c = certeza(ev), x = auxDe(ev, h);
    if (x) {
      var sin = opts && (opts.sinAux === true || opts.sinAux === x.a.id);
      var pa = sin ? 0 : valor(x.a.prior, 'credencia').p, LA = valor(x.lik, 'expectativa');
      var mezcla = function (a, b) { return clamp(pa * a + (1 - pa) * b); };
      L = { p: mezcla(LA.p, L.p), lo: mezcla(LA.lo, L.lo), hi: mezcla(LA.hi, L.hi), inescrutable: L.inescrutable || LA.inescrutable, rango: L.rango || LA.rango, desacuerdo: L.desacuerdo };
    }
    if (c >= 1) return L;
    var f = function (x) { return clamp(c * x + (1 - c) * (1 - x)); }; // creciente si c > ½: la banda se conserva
    return { p: f(L.p), lo: f(L.lo), hi: f(L.hi), inescrutable: L.inescrutable, rango: L.rango, desacuerdo: L.desacuerdo };
  }

  function tieneRaiz(ev, hay) { return !!ev.raiz && ev.raiz !== ev.id && !!hay[ev.raiz]; }

  /* La presunción de una hipótesis: un factor sobre su prior, si está activa
     (o siempre, con `aunqueApagada`, para mostrar su efecto). */
  function presuncion(h, aunqueApagada) {
    var n = h.pres && (h.pres.on || aunqueApagada) && ESC.nivel('presuncion', h.pres.n);
    return n ? n.f : 1;
  }

  /* opts.hasta: cuántos datos incluir (por defecto, todos).
     opts.uniforme: ignorar los priors declarados (y las presunciones).
     opts.presunciones: false para ignorarlas; o un id, para aplicar sólo esa. */
  function calcular(caso, opts) {
    opts = opts || {};
    var H = caso.hipotesis, n = H.length;
    var E = caso.evidencia.slice(0, opts.hasta == null ? caso.evidencia.length : opts.hasta);

    var pr = H.map(function (h) {
      if (opts.uniforme) return { p: 1, lo: 1, hi: 1 };
      var v = valor(h.prior, 'credencia');
      var f = opts.presunciones === false ? 1 :
        typeof opts.presunciones === 'string' ? (h.id === opts.presunciones ? presuncion(h, true) : 1) : presuncion(h);
      return f === 1 ? v : { p: v.p * f, lo: v.lo * f, hi: v.hi * f }; // sólo cuentan las proporciones
    });

    // log-pesos: punto, cota baja y cota alta de cada hipótesis
    var lp = pr.map(function (x) { return Math.log(x.p); });
    var llo = pr.map(function (x) { return Math.log(x.lo); });
    var lhi = pr.map(function (x) { return Math.log(x.hi); });

    var tray = [normalizar(lp)];
    var contrib = [];               // contribución en log de cada dato a cada hipótesis
    var inescrutables = 0, rangos = 0, desacuerdos = 0;

    // Un dato con raíz declarada se pesó «sabiendo ya la raíz»: P(E | H, raíz).
    // Es la regla de la cadena, exacta; el exponente de independencia ya no va.
    var hay = {};
    caso.evidencia.forEach(function (ev) { hay[ev.id] = true; });
    E.forEach(function (ev) {
      var d = tieneRaiz(ev, hay) ? 1 : pesoDep(ev.dep);
      var c = H.map(function (h, i) {
        var L = verosimilitud(ev, h, opts, caso);
        if (L.inescrutable) inescrutables++;
        if (L.rango) rangos++;
        if (L.desacuerdo) desacuerdos++;
        lp[i] += d * Math.log(L.p);
        llo[i] += d * Math.log(L.lo);
        lhi[i] += d * Math.log(L.hi);
        return d * Math.log(L.p);
      });
      contrib.push(c);
      tray.push(normalizar(lp));
    });

    var post = normalizar(lp);

    // Banda: Hi en su peor caso (sus cotas bajas contra las altas de las demás)
    // y en su mejor caso. Exacta para incertidumbre en caja, porque el
    // posterior de Hi crece con su propio peso y decrece con el de las otras.
    var banda = H.map(function (h, i) {
      function cota(propio, ajeno) {
        var v = ajeno.slice(); v[i] = propio[i];
        return normalizar(v)[i];
      }
      return { lo: cota(llo, lhi), hi: cota(lhi, llo) };
    });

    var lider = post.indexOf(Math.max.apply(null, post));

    var items = E.map(function (ev, k) {
      var c = contrib[k];
      var max = Math.max.apply(null, c), min = Math.min.apply(null, c);
      var factor = Math.exp(max - min);
      // impacto: cuánto se mueve la hipótesis líder si se quita este dato
      var sin = normalizar(lp.map(function (l, i) { return l - c[i]; }));
      return {
        id: ev.id,
        factor: factor,
        fuerza: ESC.leerFuerza(factor),
        favorece: n > 1 && factor > 1.0001 ? c.indexOf(max) : -1,
        desfavorece: n > 1 && factor > 1.0001 ? c.indexOf(min) : -1,
        impacto: post[lider] - sin[lider],
        contrib: c
      };
    });

    return {
      priors: tray[0],
      post: post.map(function (p, i) {
        return { id: H[i].id, p: p, lo: banda[i].lo, hi: banda[i].hi, nivel: ESC.leer(p) };
      }),
      lider: lider,
      tray: tray,
      logs: lp,
      items: items,
      inescrutables: inescrutables,
      rangos: rangos,
      desacuerdos: desacuerdos
    };
  }

  /* Odds a favor de la líder contra la segunda, en palabras. */
  function odds(p, q) {
    if (q <= 0) return '∞ : 1';
    var r = p / q;
    if (r >= 100) return Math.round(r).toLocaleString('es') + ' : 1';
    if (r >= 10) return r.toFixed(0) + ' : 1';
    if (r >= 0.95) return r.toFixed(1).replace('.', ',') + ' : 1';
    return '1 : ' + odds(q, p).split(' : ')[0]; // menos de 1: se da vuelta, «1 : 99» y no «0,0 : 1»
  }

  /* Cuánto se mueve la hipótesis i si se quita el dato k: positivo si el dato la favorece. */
  function impactoEn(r, k, i) {
    var c = r.items[k].contrib;
    return r.post[i].p - normalizar(r.logs.map(function (l, j) { return l - c[j]; }))[i];
  }

  return { valor: valor, auxDe: auxDe, certeza: certeza, presuncion: presuncion, calcular: calcular, impactoEn: impactoEn, normalizar: normalizar, odds: odds, pesoDep: pesoDep };
})();

if (typeof module !== 'undefined') module.exports = Bayes;
