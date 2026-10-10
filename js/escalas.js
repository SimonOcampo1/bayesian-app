/* Las escalas granulares: el vocabulario con que se pesa.
   Cada nivel tiene un valor puntual (el que entra al cálculo) y una franja (lo
   que abarca su nombre). Las franjas de una escala no se solapan. Sólo la de
   «Inescrutable» entra al cálculo, como banda de incertidumbre. */

var ESCALAS = {

  /* Probabilidad de una hipótesis (la clave interna sigue siendo 'credencia'): qué tan probable es una hipótesis. Sirve para los priors y para
     leer los posteriors. Adaptada de Kent (1964) y del lenguaje calibrado del
     IPCC, partida en franjas disjuntas. */
  credencia: [
    { k: 'c0',  nombre: 'Prácticamente imposible', p: 0.005, lo: 0,    hi: 0.01,
      sentido: 'Ni se considera seriamente. Haría falta evidencia extraordinaria para tomarla en cuenta.',
      implica: 'Actuar como si fuera falsa sin necesidad de argumentarlo.' },
    { k: 'c1',  nombre: 'Extremadamente improbable', p: 0.03, lo: 0.01, hi: 0.05,
      sentido: 'Posible en principio, pero todo lo que sabemos apunta en contra.',
      implica: 'Descartarla en la práctica, sin cerrarla en teoría.' },
    { k: 'c2',  nombre: 'Muy improbable', p: 0.10, lo: 0.05, hi: 0.15,
      sentido: 'Una apuesta de uno contra nueve: sucede, pero rara vez.',
      implica: 'Creer que es falsa, con una reserva explícita.' },
    { k: 'c3',  nombre: 'Improbable', p: 0.25, lo: 0.15, hi: 0.35,
      sentido: 'Hay razones serias a favor, pero pesan menos que las contrarias.',
      implica: 'Inclinarse en contra sin descalificar a quien la sostiene.' },
    { k: 'c4',  nombre: 'Algo improbable', p: 0.40, lo: 0.35, hi: 0.45,
      sentido: 'Ligeramente desfavorecida; un dato más podría darla vuelta.',
      implica: 'Suspender el juicio con una leve inclinación en contra.' },
    { k: 'c5',  nombre: 'Equilibrio', p: 0.50, lo: 0.45, hi: 0.55,
      sentido: 'Tan probable como no. La evidencia no inclina la balanza.',
      implica: 'Suspender el juicio. Agnosticismo en sentido estricto.' },
    { k: 'c6',  nombre: 'Algo probable', p: 0.60, lo: 0.55, hi: 0.65,
      sentido: 'Ligeramente favorecida; la ventaja es frágil.',
      implica: 'Inclinarse a favor, sin todavía creerla.' },
    { k: 'c7',  nombre: 'Probable', p: 0.75, lo: 0.65, hi: 0.85,
      sentido: 'Más probable que no, con margen claro: tres contra uno.',
      implica: 'Creerla en sentido débil; mantenerla abierta a revisión.' },
    { k: 'c8',  nombre: 'Muy probable', p: 0.90, lo: 0.85, hi: 0.95,
      sentido: 'Nueve contra uno. Lo contrario sería una sorpresa.',
      implica: 'Creerla y actuar en consecuencia.' },
    { k: 'c9',  nombre: 'Extremadamente probable', p: 0.97, lo: 0.95, hi: 0.99,
      sentido: 'La duda que queda es teórica más que práctica.',
      implica: 'Tratarla como conocimiento para casi todo propósito.' },
    { k: 'c10', nombre: 'Prácticamente cierta', p: 0.995, lo: 0.99, hi: 1,
      sentido: 'Del orden de la certeza moral.',
      implica: 'Sólo una revolución en la evidencia la movería.' }
  ],

  /* Expectativa: P(E | H). La pregunta es siempre la misma (si H fuera
     verdadera, ¿cuánto esperarías encontrar E?) y se responde hipótesis por
     hipótesis. Es la probabilidad "básica" en el sentido de Climenhaga (2020):
     la de un dato condicionada a lo que lo explicaría. */
  expectativa: [
    { k: 'e0', nombre: 'Casi imposible', p: 0.005, lo: 0.001, hi: 0.01,
      sentido: 'H prácticamente excluye E. Si E ocurrió, H queda casi refutada.',
      implica: 'Un dato así, si es firme, decide la cuestión contra H.' },
    { k: 'e1', nombre: 'Muy sorprendente', p: 0.03, lo: 0.01, hi: 0.06,
      sentido: 'H no lo excluye, pero haría falta una casualidad grande.',
      implica: 'Pide a H una explicación auxiliar; vigilar que no sea ad hoc.' },
    { k: 'e2', nombre: 'Sorprendente', p: 0.10, lo: 0.06, hi: 0.18,
      sentido: 'Bajo H, esto pasaría más o menos una vez de cada diez.',
      implica: 'Cuenta en contra de H si otra hipótesis lo espera más.' },
    { k: 'e3', nombre: 'Algo inesperado', p: 0.25, lo: 0.18, hi: 0.35,
      sentido: 'H tolera E sin predecirlo.',
      implica: 'Fuerza modesta; depende de lo que digan las rivales.' },
    { k: 'e4', nombre: 'Indiferente', p: 0.50, lo: 0.35, hi: 0.65,
      sentido: 'H no dice nada sobre E: tan esperable como no.',
      implica: 'Si todas las hipótesis están aquí, E no tiene fuerza evidencial.' },
    { k: 'e5', nombre: 'Algo esperable', p: 0.72, lo: 0.65, hi: 0.78,
      sentido: 'H inclina hacia E sin exigirlo.',
      implica: 'Fuerza modesta a favor de H frente a quien lo espere menos.' },
    { k: 'e6', nombre: 'Esperable', p: 0.85, lo: 0.78, hi: 0.90,
      sentido: 'Es lo que uno anticiparía si H fuera verdadera.',
      implica: 'Confirma a H en la medida en que las rivales no lo esperen.' },
    { k: 'e7', nombre: 'Muy esperable', p: 0.95, lo: 0.90, hi: 0.98,
      sentido: 'Bajo H, lo raro sería no encontrarlo.',
      implica: 'Su ausencia contaría seriamente contra H.' },
    { k: 'e8', nombre: 'Casi seguro', p: 0.99, lo: 0.98, hi: 1,
      sentido: 'H prácticamente implica E.',
      implica: 'No encontrarlo refutaría a H; encontrarlo, por sí solo, prueba poco.' },
    { k: 'ex', nombre: 'Inescrutable', p: 0.50, lo: 0.01, hi: 0.99, inescrutable: true,
      sentido: 'No estamos en condiciones de saber qué predice H aquí.',
      implica: 'El dato no mueve el punto central, pero ensancha la incertidumbre del resultado: es el costo que señala Climenhaga (2025) para el escepticismo teísta.' }
  ],

  /* Fuerza de un dato: el factor de Bayes entre la hipótesis que más lo espera
     y la que menos. Umbrales de Jeffreys (1939) en la versión de Kass y
     Raftery (1995), con un escalón inferior agregado. */
  fuerza: [
    { min: 1,   nombre: 'Nula',       sentido: 'Las hipótesis esperan el dato por igual: no discrimina.' },
    { min: 1.5, nombre: 'Débil',      sentido: 'Apenas digna de mención: mueve la aguja, no la balanza.' },
    { min: 3,   nombre: 'Moderada',   sentido: 'Sustancial: un dato así, solo, cambia una opinión indecisa.' },
    { min: 10,  nombre: 'Fuerte',     sentido: 'Diez veces más esperado bajo una hipótesis que bajo otra.' },
    { min: 30,  nombre: 'Muy fuerte', sentido: 'Haría falta un prior muy desigual para resistirlo.' },
    { min: 100, nombre: 'Decisiva',   sentido: 'Por sí solo zanja la cuestión, salvo priors extremos.' }
  ],

  /* Presunción: la carga de la prueba que reclama una hipótesis (VII.2 de
     disputationes), declarada como un multiplicador sobre las razones de su
     prior. Se activa o no; la sensibilidad muestra el resultado con y sin ella. */
  presuncion: [
    { k: 'p2',  nombre: 'Leve',     f: 2,  sentido: 'Inclina el empate: el doble de razones a su favor antes de los datos.' },
    { k: 'p4',  nombre: 'Moderada', f: 4,  sentido: 'Quien la discute tiene que traer evidencia de verdad.' },
    { k: 'p10', nombre: 'Fuerte',   f: 10, sentido: 'Hace falta evidencia fuerte para darla vuelta.' }
  ],

  /* Certeza del dato: qué tan seguro estoy de que el hecho ocurrió, partiendo
     de la indiferencia. Actualización de Jeffrey en la forma de Field (1978):
     la verosimilitud pasa a c·P(E|H) + (1−c)·(1−P(E|H)). Con c = 1, la
     condicionalización de siempre; con ½, el dato no pesa. Nunca por debajo de
     ½: eso sería tener evidencia de que el hecho no ocurrió, que es otro dato. */
  certeza: [
    { k: 'cierto', nombre: 'Cierto',       c: 1,
      sentido: 'Fuera de discusión: se condiciona sobre el dato sin más.' },
    { k: 'c95',    nombre: 'Casi cierto',  c: 0.95,
      sentido: 'Bien atestiguado; queda una duda residual (texto, datación, lectura).' },
    { k: 'c85',    nombre: 'Muy probable', c: 0.85,
      sentido: 'Lo sostiene la mayoría de los especialistas, con objeciones serias.' },
    { k: 'c70',    nombre: 'Probable',     c: 0.7,
      sentido: 'Más bien sí que no, pero la disputa sobre el hecho mismo está viva.' },
    { k: 'c60',    nombre: 'Dudoso',       c: 0.6,
      sentido: 'Apenas inclinado a favor: el dato casi no pesa.' }
  ],

  /* Independencia: cuánto de un dato es nuevo respecto de los demás (VII.3 de
     disputationes). Es un exponente sobre su factor: un dato redundante cuenta
     menos. Por defecto, ante la duda, dependiente: sobrestimar la independencia
     infla la confianza, y ése es el error caro. */
  dependencia: [
    { k: 'ind',  nombre: 'Independiente',            peso: 1,
      sentido: 'Fuente y razón propias: no comparte origen ni sesgo con otro dato.' },
    { k: 'parc', nombre: 'Parcialmente dependiente', peso: 0.5,
      sentido: 'Comparte fuente, escuela o premisa con otro dato; cuenta la mitad.' },
    { k: 'red',  nombre: 'Mayormente redundante',    peso: 0.2,
      sentido: 'Es casi el mismo dato contado otra vez; cuenta un quinto.' }
  ]
};

ESCALAS.nivel = function (escala, k) {
  var arr = ESCALAS[escala];
  for (var i = 0; i < arr.length; i++) if (arr[i].k === k) return arr[i];
  return null;
};

/* El nivel de probabilidad en cuya franja cae p. */
ESCALAS.leer = function (p) {
  var arr = ESCALAS.credencia;
  for (var i = 0; i < arr.length; i++) if (p < arr[i].hi) return arr[i];
  return arr[arr.length - 1];
};

ESCALAS.leerFuerza = function (factor) {
  var arr = ESCALAS.fuerza, r = arr[0];
  for (var i = 0; i < arr.length; i++) if (factor >= arr[i].min) r = arr[i];
  return r;
};

if (typeof module !== 'undefined') module.exports = ESCALAS;
