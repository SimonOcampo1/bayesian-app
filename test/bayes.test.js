// node test/bayes.test.js
var assert = require('assert');
var Bayes = require('../js/bayes.js');

function caso(priors, datos) {
  return {
    hipotesis: priors.map(function (p, i) { return { id: 'h' + i, prior: p }; }),
    evidencia: datos.map(function (d, k) {
      var lik = {};
      d.lik.forEach(function (x, i) { lik['h' + i] = x; });
      return { id: 'e' + k, dep: d.dep, lik: lik };
    })
  };
}
var near = function (a, b, eps) { assert(Math.abs(a - b) < (eps || 1e-9), a + ' != ' + b); };

// La urna de Climenhaga (2020): P(U1 | negra) = 1/3
var r = Bayes.calcular(caso([{ v: 0.5 }, { v: 0.5 }], [{ lik: [{ v: 1 / 3 }, { v: 2 / 3 }] }]));
near(r.post[0].p, 1 / 3);
near(r.items[0].factor, 2);
assert.strictEqual(r.items[0].favorece, 1);

// Tasa base: prevalencia 1 %, sensibilidad 90 %, falsos positivos 9 % → ≈ 9,17 %
r = Bayes.calcular(caso([{ v: 0.01 }, { v: 0.99 }], [{ lik: [{ v: 0.9 }, { v: 0.09 }] }]));
near(r.post[0].p, 0.009 / (0.009 + 0.0891));

// Los priors se renormalizan: sólo cuenta la proporción
r = Bayes.calcular(caso([{ v: 0.2 }, { v: 0.6 }], []));
near(r.post[0].p, 0.25);

// Dependencia parcial: el factor cuenta como su raíz cuadrada
r = Bayes.calcular(caso([{ v: 0.5 }, { v: 0.5 }], [{ dep: 'parc', lik: [{ v: 0.8 }, { v: 0.2 }] }]));
near(r.post[0].p, 2 / 3);

// Evidencia incierta (Jeffrey/Field): certeza 0,7 sobre la urna, L' = 0,7·L + 0,3·(1−L)
var cu = caso([{ v: 0.5 }, { v: 0.5 }], [{ lik: [{ v: 1 / 3 }, { v: 2 / 3 }] }, { lik: [{ v: 0.9 }, { v: 0.2 }] }]);
cu.evidencia[0].cert = 'c70';
cu.evidencia.pop();
r = Bayes.calcular(cu);
var l1 = 0.7 / 3 + 0.3 * 2 / 3, l2 = 0.7 * 2 / 3 + 0.3 / 3;
near(r.post[0].p, l1 / (l1 + l2));
near(r.items[0].factor, l2 / l1);
// conmuta: con dos datos inciertos, el orden no cambia el posterior
cu.evidencia.push({ id: 'e1', cert: 'c85', lik: { h0: { v: 0.9 }, h1: { v: 0.2 } } });
var p1 = Bayes.calcular(cu).post[0].p;
cu.evidencia.reverse();
near(Bayes.calcular(cu).post[0].p, p1);
// sin cert, o con una clave desconocida, el dato es cierto
cu.evidencia.forEach(function (e) { e.cert = 'xx'; });
near(Bayes.calcular(cu).post[0].p, Bayes.calcular(caso([{ v: 0.5 }, { v: 0.5 }], [{ lik: [{ v: 0.9 }, { v: 0.2 }] }, { lik: [{ v: 1 / 3 }, { v: 2 / 3 }] }])).post[0].p);

// Presunción: ×4 sobre el prior de h0, sólo activa
var cp = caso([{ v: 0.5 }, { v: 0.5 }], []);
cp.hipotesis[0].pres = { n: 'p4', on: false };
near(Bayes.calcular(cp).post[0].p, 0.5);
cp.hipotesis[0].pres.on = true;
near(Bayes.calcular(cp).post[0].p, 0.8);
near(Bayes.calcular(cp, { presunciones: false }).post[0].p, 0.5);
// «sólo esa»: se aplica aunque esté apagada, para mostrar su efecto
cp.hipotesis[0].pres.on = false;
near(Bayes.calcular(cp, { presunciones: 'h0' }).post[0].p, 0.8);
near(Bayes.calcular(cp, { uniforme: true }).post[0].p, 0.5);

// Cadena condicional: un dato con raíz no lleva exponente aunque diga «parcial»
var cr = caso([{ v: 0.5 }, { v: 0.5 }], [{ lik: [{ v: 0.8 }, { v: 0.2 }] }, { dep: 'parc', lik: [{ v: 0.6 }, { v: 0.4 }] }]);
var conExp = Bayes.calcular(cr).post[0].p;
cr.evidencia[1].raiz = 'e0';
near(Bayes.calcular(cr).post[0].p, (0.8 * 0.6) / (0.8 * 0.6 + 0.2 * 0.4));
assert(Bayes.calcular(cr).post[0].p > conExp);
// una raíz que no existe (o él mismo) no cuenta: vuelve el exponente
cr.evidencia[1].raiz = 'nada';
near(Bayes.calcular(cr).post[0].p, conExp);
cr.evidencia[1].raiz = 'e1';
near(Bayes.calcular(cr).post[0].p, conExp);

// Auxiliar: P(A|H0) = 0,5; sin A el dato es 0,1 bajo H0, con A 0,9. H1 lo espera 0,5.
var ca = caso([{ v: 0.5 }, { v: 0.5 }], [{ lik: [{ v: 0.1 }, { v: 0.5 }] }]);
ca.hipotesis[0].aux = [{ id: 'a1', nombre: 'Desarrollo', prior: { v: 0.5 } }];
near(Bayes.calcular(ca).post[0].p, 0.1 / 0.6); // sin declarar que lo absorbe, nada cambia
ca.evidencia[0].aux = { h0: { a: 'a1', lik: { v: 0.9 } } };
var lh0 = 0.5 * 0.9 + 0.5 * 0.1;
near(Bayes.calcular(ca).post[0].p, lh0 / (lh0 + 0.5));
near(Bayes.calcular(ca, { sinAux: 'a1' }).post[0].p, 0.1 / 0.6);
near(Bayes.calcular(ca, { sinAux: true }).post[0].p, 0.1 / 0.6);
// una auxiliar barata (prior bajo) ayuda poco: no se cobra a costo cero
ca.hipotesis[0].aux[0].prior = { v: 0.1 };
lh0 = 0.1 * 0.9 + 0.9 * 0.1;
near(Bayes.calcular(ca).post[0].p, lh0 / (lh0 + 0.5));
// una auxiliar que no existe se ignora
ca.evidencia[0].aux.h0.a = 'otra';
near(Bayes.calcular(ca).post[0].p, 0.1 / 0.6);

// Varios evaluadores: banda (centro propio), peso igual con escuelas, lectura sola
var cv = caso([{ v: 0.5 }, { v: 0.5 }], [{ lik: [{ v: 0.8 }, { v: 0.2 }] }]);
cv.lecturas = [{ id: 'l1', nombre: 'A', escuela: 'x', lik: { e0: { h0: { v: 0.2 }, h1: { v: 0.8 } } } },
               { id: 'l2', nombre: 'B', escuela: 'x', lik: { e0: { h0: { v: 0.2 }, h1: { v: 0.8 } } } }];
r = Bayes.calcular(cv);
near(r.post[0].p, 0.8);                    // banda: el centro es la lectura propia
assert(r.post[0].lo < 0.25 && r.post[0].hi > 0.79, 'el desacuerdo ensancha la banda');
assert.strictEqual(r.desacuerdos, 2);
near(Bayes.calcular(cv, { lectura: 'l1' }).post[0].p, 0.2);
near(Bayes.calcular(cv, { lectura: '' }).post[0].p, 0.8);
cv.desacuerdo = 'igual';                   // dos de la misma escuela son una voz: 0,8 y 0,2 pesan igual
near(Bayes.calcular(cv).post[0].p, 0.5);
cv.lecturas[1].escuela = 'y';              // de escuelas distintas, son dos voces contra una
var g0 = Math.exp((Math.log(0.8) + 2 * Math.log(0.2)) / 3), g1 = Math.exp((Math.log(0.2) + 2 * Math.log(0.8)) / 3);
near(Bayes.calcular(cv).post[0].p, g0 / (g0 + g1));
cv.desacuerdo = 'propia';
near(Bayes.calcular(cv).post[0].p, 0.8);
assert.strictEqual(Bayes.calcular(cv).post[0].hi - Bayes.calcular(cv).post[0].lo < 1e-9, true);

// Cien datos fuertes no se van a NaN (logaritmos)
var cien = []; for (var i = 0; i < 100; i++) cien.push({ lik: [{ v: 0.9 }, { v: 0.1 }] });
r = Bayes.calcular(caso([{ v: 0.5 }, { v: 0.5 }], cien));
near(r.post[0].p, 1, 1e-12);
assert(isFinite(r.post[1].p));

// La banda contiene al punto; un dato inescrutable la ensancha sin mover el punto
var base = caso([{ n: 'c5' }, { n: 'c5' }], [{ lik: [{ n: 'e6' }, { n: 'e2' }] }]);
var a = Bayes.calcular(base);
base.evidencia.push({ id: 'x', lik: { h0: { n: 'ex' }, h1: { n: 'ex' } } });
var b = Bayes.calcular(base);
near(a.post[0].p, b.post[0].p);
assert(b.post[0].lo < a.post[0].lo && b.post[0].hi > a.post[0].hi);
// Sin inescrutables no hay banda: el redondeo de la escala no es incertidumbre
near(a.post[0].lo, a.post[0].p); near(a.post[0].hi, a.post[0].p);
b.post.forEach(function (x) { assert(x.lo <= x.p + 1e-12 && x.p <= x.hi + 1e-12); });
assert.strictEqual(b.inescrutables, 2);

// Trayectoria: un paso por dato, más el de partida
assert.strictEqual(b.tray.length, 3);

// Tres hipótesis, sin datos y sin priors declarados → uniforme
r = Bayes.calcular(caso([{}, {}, {}], []));
r.post.forEach(function (x) { near(x.p, 1 / 3); });

// impactoEn: en la urna, quitar la única extracción devuelve U2 a 1/2
r = Bayes.calcular(caso([{ v: 0.5 }, { v: 0.5 }], [{ lik: [{ v: 1 / 3 }, { v: 2 / 3 }] }]));
near(Bayes.impactoEn(r, 0, 1), 2 / 3 - 1 / 2);
near(Bayes.impactoEn(r, 0, 0), 1 / 3 - 1 / 2);

// Rango propio: de «Algo inesperado» (0,25) a «Esperable» (0,85) → centro 0,55, banda de extremo a extremo
var ESC = require('../js/escalas.js');
var v = Bayes.valor({ n: 'e6', hasta: 'e3' }, 'expectativa');
near(v.p, 0.55); near(v.lo, 0.25); near(v.hi, 0.85); assert(v.rango);
assert(!Bayes.valor({ n: 'e6', hasta: 'e6' }, 'expectativa').rango); // el mismo nivel: no es rango
assert(!Bayes.valor({ n: 'e6', hasta: 'ex' }, 'expectativa').rango); // con inescrutable, tampoco
r = Bayes.calcular(caso([{ v: 0.5 }, { v: 0.5 }], [{ lik: [{ n: 'e3', hasta: 'e6' }, { v: 0.55 }] }]));
near(r.post[0].p, 0.5); assert.strictEqual(r.rangos, 1);
assert(r.post[0].lo < 0.33 && r.post[0].hi > 0.6);

console.log('bayes: ok');
