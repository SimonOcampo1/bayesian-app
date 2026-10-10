/* Las plantillas. Dos clases:

   - Ejemplos resueltos (urna, diagnóstico, taxi): números objetivos, para ver
     el mecanismo funcionar.
   - Plantillas abiertas (teísmo, resurrección, tres tradiciones): traen las
     hipótesis, los datos y las razones de cada lado en la nota, pero todas las
     expectativas en «Indiferente» y los priors simétricos. Una plantilla que
     viniera pesada elegiría el resultado por el usuario (disputationes,
     docs/metodo.md VII.2). */

var CASOS = (function () {

  var COLORES = ['#B4553E', '#7E9CC8', '#C9A961', '#8FAE86', '#A37BB8', '#D08268', '#5FA8A0', '#C47E9B'];

  function h(id, nombre, desc, prior, color) {
    return { id: id, nombre: nombre, desc: desc || '', prior: prior || { n: 'c5' }, color: color };
  }

  // `desc`: qué es el dato (lo escribe la plantilla); `notas`: las de quien pesa
  function e(id, titulo, desc, lik, dep) {
    return { id: id, titulo: titulo, desc: desc || '', notas: [], lik: lik || {}, dep: dep || 'ind' };
  }

  function caso(id, titulo, desc, hips, evs) {
    hips.forEach(function (x, i) { if (!x.color) x.color = COLORES[i % COLORES.length]; });
    return {
      id: id, titulo: titulo, desc: desc, hipotesis: hips, evidencia: evs,
      sellado: false, revelado: null, intuicion: null, bitacora: []
    };
  }

  var V = function (x) { return { v: x }; };

  var urna = caso('urna', 'La urna de Climenhaga',
    'Una urna elegida a cara o cruz entre U1 (1 negra, 2 blancas) y U2 (2 negras, 1 blanca). Se saca una bola y es negra; se repone y se saca otra, también negra. El ejemplo con que Climenhaga (2020) abre «The Structure of Epistemic Probabilities».',
    [h('u1', 'U1 · 1 negra, 2 blancas', 'La urna con mayoría blanca.', V(0.5)),
     h('u2', 'U2 · 2 negras, 1 blanca', 'La urna con mayoría negra.', V(0.5))],
    [e('b1', 'Primera extracción: negra', 'P(negra | U1) = 1/3 y P(negra | U2) = 2/3: se leen directo del contenido de cada urna. Son probabilidades básicas en el sentido de Climenhaga: la de un dato condicionada a lo que lo explica.',
       { u1: V(1 / 3), u2: V(2 / 3) }),
     e('b2', 'Segunda extracción (con reposición): negra', 'Con reposición, dada la urna, la segunda extracción es independiente de la primera: la urna «tapa» (screens off) una de la otra. Por eso el dato cuenta entero.',
       { u1: V(1 / 3), u2: V(2 / 3) })]);

  var diagnostico = caso('diagnostico', 'Diagnóstico: la falacia de la tasa base',
    'Una enfermedad afecta al 1 % de la población. El test detecta el 90 % de los casos y da falso positivo en el 9 % de los sanos. Salís positivo. ¿Qué tan probable es que estés enfermo? La mayoría de la gente (y muchos médicos) responde «90 %».',
    [h('enf', 'Enfermo', 'Tener la enfermedad.', V(0.01), '#B4553E'),
     h('sano', 'Sano', 'No tenerla.', V(0.99), '#8FAE86')],
    [e('t1', 'Primer test: positivo', 'Sensibilidad 90 %: P(+ | enfermo) = 0,90. Falsos positivos 9 %: P(+ | sano) = 0,09. Factor de Bayes 10: fuerte. Y aun así el posterior queda lejos del 90 %, porque partía del 1 %.',
       { enf: V(0.9), sano: V(0.09) }),
     e('t2', 'Segundo test, de otro laboratorio: positivo', 'Si el segundo test usa otro método, sus errores no se correlacionan con los del primero y cuenta entero. Si fuera el mismo test repetido en la misma muestra, habría que marcarlo como dependiente: dos fuentes que fallan juntas cuentan casi como una.',
       { enf: V(0.9), sano: V(0.09) })]);

  var taxi = caso('taxi', 'El taxi del testigo',
    'De noche, un taxi atropella a alguien y huye. En la ciudad el 85 % de los taxis son verdes y el 15 % azules. Un testigo dice que era azul; probado en las mismas condiciones, acierta el color el 80 % de las veces. El problema de Tversky y Kahneman (1982).',
    [h('azul', 'Era azul', '', V(0.15), '#7E9CC8'),
     h('verde', 'Era verde', '', V(0.85), '#8FAE86')],
    [e('test', 'El testigo dice «azul»', 'P(dice azul | azul) = 0,80; P(dice azul | verde) = 0,20. El testimonio es fuerte (factor 4) pero la tasa base lo es más: el resultado no llega a la mitad.',
       { azul: V(0.8), verde: V(0.2) })]);

  var dios = caso('teismo', '¿Existe Dios? Un caso acumulativo',
    'La estructura de Swinburne (The Existence of God, 2004): cada dato es un argumento C-inductivo (sube o baja la probabilidad) y la conclusión sale de la suma, no de un argumento aislado. Plantilla abierta: todas las expectativas en «Indiferente». Poston (2020) sugiere que las teorías globales serias son pocas: teísmo, naturalismo y axiarquismo.',
    [h('teismo', 'Teísmo', 'Existe un ser personal, omnipotente, omnisciente y perfectamente bueno, que explica todo lo demás.', null, '#C9A961'),
     h('nat', 'Naturalismo', 'No hay nada fuera del orden natural; lo físico es el último nivel de explicación.', null, '#7E9CC8'),
     h('axi', 'Axiarquismo', 'El valor mismo, sin agente, explica la existencia (Leslie, Rescher). La tercera vía de Poston (2020).', null, '#8FAE86')],
    [e('existe', 'Existe algo y no nada; existe un universo contingente', 'A favor del teísmo: un agente necesario da razón de lo contingente (Swinburne cap. 7; argumentos cosmológicos). Del otro lado: el naturalismo puede tomar el universo, o sus leyes, como hecho bruto, y no es claro que un hecho bruto sea improbable a priori (Oppy, Arguing about Gods, 2006).'),
     e('orden', 'El universo obedece leyes simples y uniformes', 'Swinburne (cap. 8): un Dios tendría razones para hacer un mundo ordenado y cognoscible; sin él, la regularidad nómica no tiene explicación. Réplica: cualquier universo con observadores tiene que ser ordenado (selección observacional).'),
     e('ajuste', 'Las constantes físicas están finamente ajustadas para la vida', 'Swinburne (2005), Collins (2009), Barnes. P(ajuste | naturalismo de universo único) sería muy baja. Réplicas: multiverso, problema de la medida (McGrew, McGrew y Vestrup 2001), y el argumento de que un Dios no necesitaría ajustar nada (Donahue responde a las tres objeciones).'),
     e('conciencia', 'Existen seres conscientes', 'Swinburne, argumento de la conciencia; Blondé y Jansen. Si la conciencia no se reduce a lo físico, el naturalismo no la predice. El fisicalista responde que la conciencia es lo que ciertos sistemas físicos hacen.'),
     e('moral', 'Existe conocimiento moral objetivo', 'El argumento moral: si hay deberes objetivos, son más esperables con un legislador. Wielenberg (en Craig y Wielenberg) defiende un realismo moral robusto sin Dios. El axiarquismo, por definición, también lo espera.'),
     e('mal', 'Existe el mal y el sufrimiento que observamos', 'Draper (1989): el patrón de dolor y placer es más esperable bajo la hipótesis de indiferencia que bajo el teísmo. Las teodiceas (Swinburne 1998; Hick) buscan subir P(mal | teísmo). Si se lo declara inescrutable (escepticismo teísta), Climenhaga (2025) muestra el costo: lo inescrutable contagia el resultado entero.'),
     e('ocultamiento', 'Muchos que buscan a Dios no lo encuentran', 'El argumento del ocultamiento (Schellenberg): un Dios amoroso haría su existencia evidente a quien la busca. Réplicas: valor de la libertad, del crecimiento moral; el ocultamiento como condición de una respuesta libre.'),
     e('experiencia', 'Muchos reportan experiencia de Dios', 'Principio de credulidad (Swinburne cap. 13); conservadurismo fenoménico (Tucker 2013). Pesa poco y es derrotable, y la diversidad de experiencias incompatibles la debilita (disputationes VII.5).', null, 'parc'),
     e('milagros', 'El testimonio histórico sobre la resurrección de Jesús', 'McGrew y McGrew (2009): un caso acumulativo con factores de Bayes para cada dato. Hume lo niega en principio; Earman (2000) muestra que el argumento de Hume falla en sus propios términos bayesianos. Para pesarlo en detalle, usá la plantilla de la resurrección.')]);

  var resurreccion = caso('resurreccion', 'La resurrección de Jesús',
    'Las hipótesis rivales que discute la literatura (Habermas y Licona 2004; Loke 2020; McGrew y McGrew 2009). El prior de la resurrección es el punto de toda la disputa: Hume lo pone tan bajo que ningún testimonio alcanza; Earman (2000) responde que esa conclusión no se sigue. La app no lo elige: fijalo vos y mirá el análisis de sensibilidad.',
    [h('res', 'Resurrección', 'Jesús resucitó corporalmente; Dios lo levantó de entre los muertos.', null, '#C9A961'),
     h('alu', 'Alucinaciones o visiones', 'Los discípulos tuvieron experiencias subjetivas que interpretaron como apariciones.', null, '#7E9CC8'),
     h('ley', 'Leyenda tardía', 'Los relatos se desarrollaron décadas después; el núcleo histórico es mínimo.', null, '#8FAE86'),
     h('robo', 'Robo o fraude', 'Alguien sacó el cuerpo; los discípulos mintieron o fueron engañados.', null, '#A37BB8'),
     h('desm', 'Muerte aparente', 'Jesús no murió en la cruz y se recuperó.', null, '#D08268')],
    [e('muerte', 'Jesús murió crucificado', 'Hecho mínimo aceptado casi unánimemente (Habermas y Licona). Es el dato que más golpea a la muerte aparente.'),
     e('sepultura', 'Fue sepultado en una tumba conocida', 'Relato de José de Arimatea (Mc 15). Discutido: Crossan sostiene que no hubo sepultura honrosa.'),
     e('tumba', 'La tumba fue hallada vacía', 'Testimonio de mujeres (criterio de vergüenza), polémica judía que presupone la tumba vacía (Mt 28,11-15). Escépticos: relato tardío en Marcos.'),
     e('apariciones', 'Individuos y grupos dijeron ver a Jesús vivo', '1 Cor 15,3-8: credo temprano (años 30). Apariciones grupales (los Doce, los quinientos). Pesa contra alucinaciones si las alucinaciones colectivas son raras; es lo que discuten los partidarios de las visiones.'),
     e('pablo', 'Pablo, perseguidor, se convierte', 'Conversión de un enemigo (Gál 1). Ojo: comparte fuente con las apariciones (1 Cor 15).', null, 'parc'),
     e('santiago', 'Santiago, hermano escéptico, se convierte', '1 Cor 15,7; Josefo, Ant. 20.200 sobre su martirio. Mismo cuidado que con Pablo.', null, 'parc'),
     e('fe', 'Surge la fe pascual entre judíos del siglo I', 'Una resurrección individual antes del fin de los tiempos no era una expectativa judía (Wright 2003). Los escépticos señalan analogías de movimientos que sobrevivieron a la muerte de su líder.')]);

  /* El acople con disputationes: una cuestión = un dato. El dato no es la
     cuestión sino lo que muestran las fuentes sobre ella, y la pregunta es qué
     tan esperable es eso bajo cada tradición. Las dependencias salen de la
     tabla de docs/metodo.md, VII.3. */
  function q(id, num, titulo, pregunta, dep, extra) {
    return e(id, num + ' · ' + titulo,
      pregunta + ' El dato es lo que muestran las fuentes (Escritura, Padres, concilios, historia) sobre esta cuestión; la pregunta es qué tan esperable es ese estado de las fuentes si cada tradición fuera la verdadera. Ficha: disputationes, docs/topicos.md §' + num + '.' + (extra ? ' ' + extra : ''),
      null, dep);
  }

  var tradiciones = caso('tradiciones', 'Las tres tradiciones',
    'La pregunta de disputationes: ¿cuál de las tres tradiciones cristianas es la más probable? Priors simétricos (VII.2: la carga de la prueba es el prior, y la app no la elige). Las cuestiones que dependen de otra entran como parcialmente dependientes (VII.3). Las de método (eje VII) no son datos: son reglas, y ya están dentro de la app.',
    [h('cat', 'Católica', 'La Iglesia en comunión con el obispo de Roma.', null, '#C9A961'),
     h('ort', 'Ortodoxa', 'La comunión de las Iglesias ortodoxas orientales.', null, '#7E9CC8'),
     h('pro', 'Protestante', 'Las Iglesias de la Reforma.', null, '#8FAE86')],
    [q('i1', 'I.1', 'La regla de fe', '¿Cuál es la regla de fe?', 'ind', 'Es la cuestión raíz: casi todo el resto depende de ella.'),
     q('i2', 'I.2', 'El canon', '¿Quién fijó el canon, y con qué autoridad?', 'parc'),
     q('i3', 'I.3', 'La infalibilidad', '¿Hay infalibilidad en la Iglesia, y dónde está?', 'parc'),
     q('i4', 'I.4', 'El desarrollo doctrinal', '¿Es legítimo el desarrollo doctrinal?', 'parc', 'Ojo: el desarrollo es una auxiliar; ¿la pedía la teología católica antes del dato que absorbe? (VII.4).'),
     q('i5', 'I.5', 'La perspicuidad', '¿Es la Escritura perspicua?', 'parc'),
     q('i6', 'I.6', 'Los concilios ecuménicos', '¿Qué hace ecuménico a un concilio?', 'parc'),
     q('ii1', 'II.1', 'El papado', '¿Es el primado romano de jurisdicción, de honor, o ninguno?', 'parc', 'Bloque «la autoridad de Roma» con I.3, I.6 y II.2: Calcedonia, Hormisdas y Éfeso traen las cuatro en el mismo documento.'),
     q('ii2', 'II.2', 'El episcopado monárquico en Roma', '¿Hubo obispo monárquico en Roma en los siglos I-II?', 'parc', 'Argumento del silencio (VII.1): entra como razón de verosimilitud, por defecto débil, con las explicaciones rivales del silencio a la vista.'),
     q('ii3', 'II.3', 'Los límites de la Iglesia', '¿Dónde están los límites de la Iglesia, y qué reconoce cada una en las otras?'),
     q('ii4', 'II.4', 'La sucesión apostólica', '¿Qué transmite la ordenación, y quién la tiene válida?'),
     q('ii5', 'II.5', 'El Filioque', '¿Podía añadirse la cláusula al Credo, y es verdadera?'),
     q('iii1', 'III.1', 'La justificación', '¿Qué es la justificación?'),
     q('iii3', 'III.3', 'La gracia y el libre albedrío', '¿Cómo se componen la gracia y la libertad?'),
     q('iii4', 'III.4', 'La expiación', '¿Qué logra la cruz?'),
     q('iii5', 'III.5', 'La perseverancia', '¿Se puede perder la salvación?'),
     q('iii6', 'III.6', 'El pecado original', '¿Se hereda la culpa, o solo sus consecuencias?'),
     q('iii7', 'III.7', 'El purgatorio y los difuntos', '¿Hay purificación después de la muerte?'),
     q('iv1', 'IV.1', 'Los sacramentos', '¿Qué es un sacramento y cuántos hay?'),
     q('iv2', 'IV.2', 'La Eucaristía', '¿Qué está en el altar, y qué se hace ahí?'),
     q('iv3', 'IV.3', 'El bautismo', '¿A quién se bautiza, y qué obra el bautismo?'),
     q('iv4', 'IV.4', 'Los iconos', '¿Es lícito venerar una imagen?'),
     q('iv5', 'IV.5', 'Los santos y las reliquias', '¿Se puede pedir a los santos?'),
     q('iv6', 'IV.6', 'La liturgia', '¿Qué prueba la liturgia sobre la fe de la Iglesia antigua?'),
     q('v1', 'V.1', 'La virginidad perpetua', '¿Permaneció María virgen?'),
     q('v2', 'V.2', 'La Inmaculada Concepción', '¿Fue María preservada del pecado original?', 'parc', 'V.2 es III.6 aplicado: sin culpa heredada no hay de qué preservar a María.'),
     q('v3', 'V.3', 'La Asunción y la Dormición', '¿Qué ocurrió al final de la vida de María, y con qué estatuto se afirma?'),
     q('v4', 'V.4', 'La veneración de María', '¿Se le reza a María, y qué lugar tiene en la salvación?'),
     q('vi1', 'VI.1', 'Los milagros', '¿Prueban los milagros la verdad de una tradición?'),
     q('vi2', 'VI.2', 'Los frutos', '¿Se puede juzgar una tradición por sus frutos?'),
     q('vi3', 'VI.3', 'La continuidad histórica', '¿A qué tradición se parece la Iglesia antigua?'),
     q('vi4', 'VI.4', 'La Reforma', '¿Fue una reforma de la Iglesia o una ruptura con ella?', 'parc', 'La Reforma es la continuidad histórica aplicada a un siglo.'),
     q('viii1', 'VIII.1', 'La deificación', '¿Es la deificación el fin de la salvación?'),
     q('viii2', 'VIII.2', 'La esencia y las energías', '¿Es real la distinción entre esencia y energías?'),
     q('viii3', 'VIII.3', 'La Septuaginta', '¿Cuál es el texto de la Iglesia?', 'parc', 'La Septuaginta es la entrada ortodoxa a I.2.'),
     q('viii4', 'VIII.4', 'El conocimiento de Dios', '¿Se conoce a Dios por purificación o por demostración?')]);

  // VII.2: la presunción que reclama cada tradición, escrita y apagada, con la
  // misma fuerza para las tres. Activarla es declarar una carga de la prueba.
  var PRES = {
    cat: 'Presunción de posesión: la Iglesia antigua estaba acá, en comunión con Roma; que prueben que se fue.',
    ort: 'Presunción de posesión: la Iglesia de los siete concilios sigue acá, sin añadidos; que prueben que se fue.',
    pro: 'Presunción escriturística: lo que no está en la Escritura tiene que probarse.'
  };
  tradiciones.hipotesis.forEach(function (x) { x.pres = { n: 'p4', on: false, nota: PRES[x.id] }; });

  // VII.4: el comodín de cada una, con la misma pregunta para las tres. P(A | H)
  // en equilibrio y «¿la pedía antes?» sin decidir: eso lo fija quien pesa.
  var AUX = {
    cat: ['El desarrollo doctrinal', 'Newman lo formula en 1845, frente a la historia. La pregunta (VII.4): ¿lo pedía la eclesiología católica antes de los datos que absorbe (I.4, VI.3)?'],
    ort: ['La continuidad de la Tradición', 'Tiene que dar cuenta de los cambios que la misma Iglesia ortodoxa registra. ¿La pedía antes de esos datos?'],
    pro: ['La Iglesia invisible', 'Anterior a la Reforma (Agustín), pero su uso para absorber la discontinuidad visible no lo es. ¿La pedía la eclesiología reformada antes de ese dato?']
  };
  tradiciones.hipotesis.forEach(function (x) { x.aux = [{ id: 'aux-' + x.id, nombre: AUX[x.id][0], prior: { n: 'c5' }, antes: '', nota: AUX[x.id][1] }]; });

  // VII.3: los bloques dirigidos. Quien gana la regla de fe gana el resto del eje;
  // V.2 es III.6 aplicado; la Reforma es la continuidad aplicada a un siglo; la
  // Septuaginta es la entrada ortodoxa al canon. El bloque de Roma (I.3, I.6,
  // II.1, II.2) no tiene dirección: sigue como «parcialmente dependiente».
  var RAIZ = { i2: 'i1', i3: 'i1', i4: 'i1', v2: 'iii6', vi4: 'vi3', viii3: 'i2' };
  tradiciones.evidencia.forEach(function (x) { if (RAIZ[x.id]) x.raiz = RAIZ[x.id]; });

  return {
    COLORES: COLORES,
    plantillas: [diagnostico, taxi, urna, dios, resurreccion, tradiciones],
    vacio: function () {
      return caso(null, 'Caso nuevo', '',
        [h(null, 'Hipótesis A', ''), h(null, 'Hipótesis B', '')], []);
    }
  };
})();
