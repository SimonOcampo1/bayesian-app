/* La enciclopedia. Precisa, sintética, directa. Base: Climenhaga (2020, 2024,
   2025), Swinburne (2004, 2005), Miller (2018), Poston (2020), Earman (2000),
   Simek (2022) y las reglas de disputationes/docs/metodo.md.
   Cada entrada: id, titulo, lema (una línea), cuerpo (HTML), fuentes. */

var F = {
  bayes1763: 'Bayes, T. (1763). An essay towards solving a problem in the doctrine of chances. Philosophical Transactions of the Royal Society, 53, 370–418.',
  climenhaga2013: 'Climenhaga, N. (2013). A problem for the alternative difference measure of confirmation. Philosophical Studies, 164, 643–651.',
  climenhaga2017a: 'Climenhaga, N. (2017). How explanation guides confirmation. Philosophy of Science, 84, 359–368.',
  climenhaga2017b: 'Climenhaga, N. (2017). Inference to the best explanation made incoherent. Journal of Philosophy, 114(5), 251–273.',
  climenhaga2020: 'Climenhaga, N. (2020). The structure of epistemic probabilities. Philosophical Studies, 177, 3213–3242.',
  climenhaga2024: 'Climenhaga, N. (2024). Epistemic probabilities are degrees of support, not degrees of (rational) belief. Philosophy and Phenomenological Research, 108(1), 153–176.',
  climenhaga2025: 'Climenhaga, N. (2025). If we can’t tell what theism predicts, we can’t tell whether God exists: Skeptical theism and Bayesian arguments from evil. En L. Buchak y D. Zimmerman (Eds.), Oxford Studies in Philosophy of Religion (Vol. 11). Oxford University Press.',
  swinburne2004: 'Swinburne, R. (2004). The Existence of God (2.ª ed.). Oxford University Press.',
  swinburne2005: 'Swinburne, R. (2005). Prior probabilities in the argument from fine-tuning. Faith and Philosophy, 22(5), 641 ss.',
  swinburneFR: 'Swinburne, R. (2005). Faith and Reason (2.ª ed.). Oxford University Press.',
  miller2018: 'Miller, C. (2018). The intrinsic probability of theism. Philosophy Compass, 13, e12523.',
  poston2020: 'Poston, T. (2020). The intrinsic probability of grand explanatory theories. Faith and Philosophy, 37(4), 401–420.',
  earman2000: 'Earman, J. (2000). Hume’s Abject Failure: The Argument Against Miracles. Oxford University Press.',
  simek2022: 'Simek, S. (2022). A Bayesian exploration of C. S. Lewis’s ‘argument from desire’. Sophia.',
  donahue: 'Donahue, M. K. Is cosmic fine-tuning evidence against design? A Bayesian reply.',
  draper1989: 'Draper, P. (1989). Pain and pleasure: An evidential problem for theists. Noûs, 23(3), 331–350.',
  mcgrew2009: 'McGrew, T. y McGrew, L. (2009). The argument from miracles: A cumulative case for the resurrection of Jesus of Nazareth. En W. L. Craig y J. P. Moreland (Eds.), The Blackwell Companion to Natural Theology (pp. 593–662). Wiley-Blackwell.',
  mcgrew2014: 'McGrew, T. (2014). The argument from silence. Acta Analytica, 29, 215–228.',
  collins2009: 'Collins, R. (2009). The teleological argument: An exploration of the fine-tuning of the universe. En W. L. Craig y J. P. Moreland (Eds.), The Blackwell Companion to Natural Theology (pp. 202–281). Wiley-Blackwell.',
  claveau2013: 'Claveau, F. (2013). The independence condition in the variety-of-evidence thesis. Philosophy of Science, 80(1), 94–118.',
  claveau2017: 'Claveau, F. y Grenier, O. (2019). The variety-of-evidence thesis: A Bayesian exploration of its surprising failures. Synthese, 196.',
  bovens2003: 'Bovens, L. y Hartmann, S. (2003). Bayesian Epistemology. Oxford University Press.',
  jeffreys1939: 'Jeffreys, H. (1939). Theory of Probability. Oxford: Clarendon Press.',
  kass1995: 'Kass, R. E. y Raftery, A. E. (1995). Bayes factors. Journal of the American Statistical Association, 90(430), 773–795.',
  good1950: 'Good, I. J. (1950). Probability and the Weighing of Evidence. Londres: Griffin.',
  pearl1988: 'Pearl, J. (1988). Probabilistic Reasoning in Intelligent Systems. San Mateo: Morgan Kaufmann.',
  strevens2001: 'Strevens, M. (2001). The Bayesian treatment of auxiliary hypotheses. British Journal for the Philosophy of Science, 52(3), 515–537.',
  hunt2012: 'Hunt, J. C. (2012). On ad hoc hypotheses. Philosophy of Science, 79(1), 1–14.',
  genest1986: 'Genest, C. y Zidek, J. V. (1986). Combining probability distributions: A critique and an annotated bibliography. Statistical Science, 1(1), 114–135.',
  schoenfield2014: 'Schoenfield, M. (2014). Permission to believe: Why permissivism is true and what it tells us about irrelevant influences on belief. Noûs, 48(2), 193–218.',
  schum1994: 'Schum, D. A. (1994). The Evidential Foundations of Probabilistic Reasoning. Nueva York: Wiley.',
  fenton2013: 'Fenton, N., Neil, M. y Lagnado, D. A. (2013). A general structure for legal arguments about evidence using Bayesian networks. Cognitive Science, 37(1), 61–102.',
  joyce2005: 'Joyce, J. M. (2005). How probabilities reflect evidence. Philosophical Perspectives, 19, 153–179.',
  jeffrey1965: 'Jeffrey, R. C. (1965). The Logic of Decision. Nueva York: McGraw-Hill.',
  field1978: 'Field, H. (1978). A note on Jeffrey conditionalization. Philosophy of Science, 45(3), 361–367.',
  wagner2002: 'Wagner, C. G. (2002). Probability kinematics and commutativity. Philosophy of Science, 69(2), 266–278.',
  kent1964: 'Kent, S. (1964). Words of estimative probability. Studies in Intelligence, 8(4), 49–65.',
  tversky1982: 'Tversky, A. y Kahneman, D. (1982). Evidential impact of base rates. En D. Kahneman, P. Slovic y A. Tversky (Eds.), Judgment under Uncertainty (pp. 153–160). Cambridge University Press.',
  glymour1980: 'Glymour, C. (1980). Theory and Evidence. Princeton University Press.',
  keynes1921: 'Keynes, J. M. (1921). A Treatise on Probability. Londres: Macmillan.',
  jaynes2003: 'Jaynes, E. T. (2003). Probability Theory: The Logic of Science. Cambridge University Press.',
  howson2006: 'Howson, C. y Urbach, P. (2006). Scientific Reasoning: The Bayesian Approach (3.ª ed.). Chicago: Open Court.',
  lipton2004: 'Lipton, P. (2004). Inference to the Best Explanation (2.ª ed.). Londres: Routledge.',
  hume1748: 'Hume, D. (1748). An Enquiry Concerning Human Understanding, sec. X: «Of Miracles».',
  oppy2006: 'Oppy, G. (2006). Arguing about Gods. Cambridge University Press.',
  kyburg1961: 'Kyburg, H. (1961). Probability and the Logic of Rational Belief. Middletown: Wesleyan University Press.',
  vanfraassen1989: 'van Fraassen, B. (1989). Laws and Symmetry. Oxford: Clarendon Press.',
  huemer2009: 'Huemer, M. (2009). Explanationist aid for the theory of inductive logic. British Journal for the Philosophy of Science, 60(2), 345–375.',
  schindler2018: 'Schindler, S. (2018). A coherentist conception of ad hoc hypotheses. Studies in History and Philosophy of Science, 67, 54–64.',
  walton2014: 'Walton, D. (2014). Burden of Proof, Presumption and Argumentation. Cambridge University Press.',
  matheson2015: 'Matheson, J. (2015). The Epistemic Significance of Disagreement. Palgrave Macmillan.',
  tucker2013: 'Tucker, C. (Ed.) (2013). Seemings and Justification. Oxford University Press.',
  metodo: 'disputationes, docs/metodo.md: «Las reglas del eje VII» (2026).',
  kahneman2011: 'Kahneman, D. (2011). Thinking, Fast and Slow. Nueva York: Farrar, Straus and Giroux.',
  schellenberg1993: 'Schellenberg, J. L. (1993). Divine Hiddenness and Human Reason. Ithaca: Cornell University Press.',
  rowe1979: 'Rowe, W. (1979). The problem of evil and some varieties of atheism. American Philosophical Quarterly, 16(4), 335–341.',
  ramsey1926: 'Ramsey, F. P. (1931 [1926]). Truth and probability. En R. B. Braithwaite (Ed.), The Foundations of Mathematics and Other Logical Essays (pp. 156–198). Londres: Routledge & Kegan Paul.',
  definetti1937: 'de Finetti, B. (1937). La prévision: ses lois logiques, ses sources subjectives. Annales de l’Institut Henri Poincaré, 7(1), 1–68.',
  teller1973: 'Teller, P. (1973). Conditionalization and observation. Synthese, 26(2), 218–258.',
  joyce1998: 'Joyce, J. M. (1998). A nonpragmatic vindication of probabilism. Philosophy of Science, 65(4), 575–603.',
  christensen1996: 'Christensen, D. (1996). Dutch-book arguments depragmatized: Epistemic consistency for partial believers. Journal of Philosophy, 93(9), 450–479.',
  fitelson1999: 'Fitelson, B. (1999). The plurality of Bayesian measures of confirmation and the problem of measure sensitivity. Philosophy of Science, 66, S362–S378.',
  crupi2007: 'Crupi, V., Tentori, K. y Gonzalez, M. (2007). On Bayesian measures of evidential support: Theoretical and empirical issues. Philosophy of Science, 74(2), 229–252.',
  laplace1814: 'Laplace, P.-S. (1814). Essai philosophique sur les probabilités. París: Courcier.',
  condorcet1785: 'Condorcet, marqués de (1785). Essai sur l’application de l’analyse à la probabilité des décisions rendues à la pluralité des voix. París: Imprimerie Royale.',
  price1767: 'Price, R. (1767). Four Dissertations (diss. IV: «On the importance of Christianity, and the nature of historical evidence, and miracles»). Londres: A. Millar y T. Cadell.',
  olsson2005: 'Olsson, E. J. (2005). Against Coherence: Truth, Probability, and Justification. Oxford: Clarendon Press.',
  brier1950: 'Brier, G. W. (1950). Verification of forecasts expressed in terms of probability. Monthly Weather Review, 78(1), 1–3.',
  dawid1982: 'Dawid, A. P. (1982). The well-calibrated Bayesian. Journal of the American Statistical Association, 77(379), 605–610.',
  lichtenstein1982: 'Lichtenstein, S., Fischhoff, B. y Phillips, L. D. (1982). Calibration of probabilities: The state of the art to 1980. En D. Kahneman, P. Slovic y A. Tversky (Eds.), Judgment under Uncertainty (pp. 306–334). Cambridge University Press.',
  tetlock2015: 'Tetlock, P. E. y Gardner, D. (2015). Superforecasting: The Art and Science of Prediction. Nueva York: Crown.',
  hacking1965: 'Hacking, I. (1965). Logic of Statistical Inference. Cambridge University Press.',
  royall1997: 'Royall, R. (1997). Statistical Evidence: A Likelihood Paradigm. Londres: Chapman & Hall.',
  sober2019: 'Sober, E. (2019). The Design Argument. Elements in the Philosophy of Religion. Cambridge University Press.',
  weisberg2005: 'Weisberg, J. (2005). Firing squads and fine-tuning: Sober on the design argument. British Journal for the Philosophy of Science, 56(4), 809–821.',
  sober2008: 'Sober, E. (2008). Evidence and Evolution: The Logic Behind the Science. Cambridge University Press.',
  leslie1989: 'Leslie, J. (1989). Universes. Londres: Routledge.',
  shimony1970: 'Shimony, A. (1970). Scientific inference. En R. Colodny (Ed.), The Nature and Function of Scientific Theories (pp. 79–172). University of Pittsburgh Press.'
};

var ENCICLOPEDIA = [
{
  id: 'fundamentos', titulo: 'Fundamentos',
  entradas: [

{ id: 'teorema', titulo: 'El teorema de Bayes',
  lema: 'Cómo debe cambiar la probabilidad de una hipótesis a la luz de un dato.',
  cuerpo: `
<p>Sea <i>H</i> una hipótesis y <i>E</i> un dato. El teorema dice:</p>
<div class="formula"><span class="nw">P(H | E)</span> = <span class="frac"><span><span class="nw">P(H)</span> · <span class="nw">P(E | H)</span></span><span><span class="nw">P(E)</span></span></span></div>
<p>donde, si las hipótesis rivales <i>H</i><sub>1</sub>…<i>H</i><sub>n</sub> son excluyentes y agotan las posibilidades,</p>
<div class="formula"><span class="nw">P(E)</span> = Σ<sub>i</sub> <span class="nw">P(H<sub>i</sub>)</span> · <span class="nw">P(E | H<sub>i</sub>)</span></div>
<p>Tres piezas. El <b>prior</b> P(H): qué tan probable era la hipótesis antes de considerar <i>E</i>. La <b>verosimilitud</b> P(E | H): qué tan esperable es <i>E</i> si <i>H</i> fuera verdadera. El <b>posterior</b> P(H | E): qué tan probable es <i>H</i> una vez considerado <i>E</i>.</p>
<p>En palabras: <b>un dato confirma una hipótesis en la medida en que esa hipótesis lo esperaba más que sus rivales.</b> No basta con que <i>H</i> «explique» <i>E</i>; importa cuánto mejor lo hace que las alternativas, y cuánto partía cada una.</p>
<p>El teorema es una consecuencia de dos líneas de los axiomas de la probabilidad y no está en discusión. Lo que se discute es qué significan sus números y de dónde salen. Lo publicó Richard Price en 1763, a partir de un manuscrito póstumo de Thomas Bayes; Laplace le dio su forma general.</p>
<p class="ejemplo"><b>Ejemplo.</b> Una urna elegida a cara o cruz: U1 tiene 1 bola negra y 2 blancas; U2, 2 negras y 1 blanca. Sale negra. P(U1 | negra) = (½ · ⅓) / (½ · ⅓ + ½ · ⅔) = ⅓. Está en las plantillas.</p>
<div data-ejemplo="urna"></div>`,
  fuentes: ['bayes1763', 'howson2006', 'climenhaga2020'] },

{ id: 'odds', titulo: 'Razones, factor de Bayes y peso de la evidencia',
  lema: 'La forma del teorema que separa lo que uno trae de lo que el dato hace.',
  cuerpo: `
<p>Comparando dos hipótesis, el denominador se cancela y queda la <b>forma de razones</b> (<i>odds</i>):</p>
<div class="formula"><span class="frac"><span><span class="nw">P(H<sub>1</sub> | E)</span></span><span><span class="nw">P(H<sub>2</sub> | E)</span></span></span> = <span class="frac"><span><span class="nw">P(H<sub>1</sub>)</span></span><span><span class="nw">P(H<sub>2</sub>)</span></span></span> × <span class="frac"><span><span class="nw">P(E | H<sub>1</sub>)</span></span><span><span class="nw">P(E | H<sub>2</sub>)</span></span></span></div>
<p>Posterior = prior × <b>factor de Bayes</b>. El factor mide la fuerza del dato y sólo del dato: cuántas veces más lo esperaba una hipótesis que la otra. Un factor de 1 significa que el dato no discrimina, por llamativo que sea.</p>
<p>Con varios datos independientes dada cada hipótesis, los factores se multiplican; en logaritmos, se suman. Turing y Good llamaron a ese logaritmo <b>peso de la evidencia</b>: cada dato agrega o resta peso, y el resultado es la suma. Es la imagen exacta de una balanza.</p>
<p>Por qué importa: dos personas que discrepan en el prior pueden acordar en el factor. Si el desacuerdo está en el prior, discutir los datos no lo resuelve; si está en el factor, discutir el prior tampoco. La forma de razones dice dónde está la discusión.</p>
<p>La fuerza verbal de un factor (débil, moderada, fuerte…) sigue la escala de Jeffreys en la versión de Kass y Raftery: ver <a href="#enciclopedia/escalas">Las escalas</a>.</p>`,
  fuentes: ['good1950', 'jeffreys1939', 'kass1995'] },

{ id: 'medidas', titulo: 'Medidas de confirmación: cuánto apoya un dato',
  lema: 'Que un dato confirme es fácil de definir; cuánto confirma, no tanto.',
  cuerpo: `
<p>La definición cualitativa es simple: <i>E</i> confirma <i>H</i> si P(H | E) > P(H). Para decir <i>cuánto</i> hay varias medidas, y no son equivalentes. Las tres más usadas:</p>
<div class="formula"><i>d</i> = <span class="nw">P(H | E)</span> − <span class="nw">P(H)</span></div>
<div class="formula"><i>r</i> = <span class="frac"><span><span class="nw">P(H | E)</span></span><span><span class="nw">P(H)</span></span></span> = <span class="frac"><span><span class="nw">P(E | H)</span></span><span><span class="nw">P(E)</span></span></span></div>
<div class="formula"><i>l</i> = <span class="frac"><span><span class="nw">P(E | H)</span></span><span><span class="nw">P(E | ¬H)</span></span></span></div>
<p>La <b>diferencia</b> <i>d</i> mide cuánto se movió la probabilidad. La <b>razón</b> <i>r</i>, por cuánto se multiplicó. La <b>verosimilitud</b> <i>l</i> es el factor de Bayes de H contra su negación; su logaritmo es el peso de la evidencia de Good (ver <a href="#enciclopedia/odds">Razones, factor de Bayes y peso de la evidencia</a>).</p>
<p>Dan órdenes distintos. Un dato puede mover más a una hipótesis que a otra según <i>d</i> y menos según <i>l</i>: <i>d</i> depende del prior (cerca de 0 o de 1 no hay lugar para moverse), <i>l</i> no. Fitelson (1999) mostró que muchos resultados clásicos de la teoría de la confirmación (sobre la conjunción irrelevante, sobre la variedad de la evidencia) valen con unas medidas y fallan con otras: es la <b>sensibilidad a la medida</b>. Quien argumenta «este dato confirma más que aquel» tiene que decir con qué medida. Good y Fitelson defienden a <i>l</i> como la medida de la fuerza de la evidencia; Crupi, Tentori y Gonzalez (2007) compararon las medidas por sus propiedades formales y contra los juicios de la gente; Climenhaga (2013) señala un problema para una de las variantes de la diferencia.</p>
<p class="app"><b>En esta app.</b> Se usan dos, para dos preguntas. La <b>fuerza</b> de un dato (nula, débil, moderada…) es una verosimilitud: el factor entre la hipótesis que más lo espera y la que menos; no depende de los priors ni de los otros datos. La <b>influencia</b> y la sensibilidad por dato son diferencias: cuántos puntos se mueve la hipótesis que va ganando si se quita el dato o se lo pesa un escalón distinto. La fuerza dice cuánto discrimina el dato; la influencia, cuánto pesó en este caso.</p>`,
  fuentes: ['fitelson1999', 'good1950', 'crupi2007', 'climenhaga2013'] },

{ id: 'epistemica', titulo: 'Probabilidad epistémica: ¿grados de apoyo o de creencia?',
  lema: 'De qué hablamos cuando decimos que una hipótesis es «probable dada la evidencia».',
  cuerpo: `
<p>La <b>probabilidad física</b> (la de un átomo que decae) es un rasgo del mundo. La <b>probabilidad epistémica</b> es la de una hipótesis <i>dada cierta evidencia</i>. Sobre qué es esta segunda hay tres respuestas clásicas:</p>
<ul>
<li><b>Grados de creencia</b> (bayesianismo subjetivo: Ramsey, de Finetti). Probabilidad = grado de creencia efectivo de un agente, con la sola exigencia de coherencia. Dos personas con la misma evidencia pueden diferir sin que ninguna se equivoque.</li>
<li><b>Grados de creencia racional</b> (bayesianismo objetivo: Jaynes, J. Williamson). Probabilidad = el grado de creencia que <i>debería</i> tener alguien con esa evidencia, restringida además por principios como la indiferencia.</li>
<li><b>Grados de apoyo</b> (Keynes, Carnap, Swinburne, T. Williamson). Probabilidad = una relación entre proposiciones: el grado en que <i>B</i> apoya a <i>A</i>, con la implicación lógica como caso límite.</li>
</ul>
<p><b>Climenhaga (2024)</b> defiende la tercera: P(A | B) es el grado, independiente de cualquier mente, en que <i>B</i> apoya a <i>A</i>; ese grado <i>determina</i> qué grado de creencia es racional, pero no es un grado de creencia. Su argumento central son casos de <b>evidencia vieja</b>: razonamos con naturalidad sobre cuánto apoya un dato que ya conocemos a una hipótesis nueva, y eso es incoherente si las probabilidades fueran nuestros grados de creencia efectivos (ver <a href="#enciclopedia/evidencia-vieja">La evidencia vieja</a>).</p>
<p class="ejemplo"><b>Terminología.</b> El inglés <i>credence</i> se traduce como <b>grado de creencia</b> (también «grado de confianza»). «Credencia» no es su equivalente: en castellano designa la mesa auxiliar junto al altar. <i>Degree of support</i>, el término de Climenhaga, se traduce como <b>grado de apoyo</b>; la tesis de su artículo es justamente que la probabilidad epistémica es lo segundo y no lo primero.</p>
<p>La lectura de apoyo es ecuménica: compatible con el permisivismo (varias funciones de apoyo admisibles) o con la unicidad (una sola), con valores precisos o imprecisos, con apoyos a priori o empíricos. Lo que fija es de qué se habla: de relaciones entre proposiciones, no de estados mentales.</p>
<p class="app"><b>En esta app.</b> Cada número que se carga se lee como una <i>estimación</i> del grado en que el dato es esperable bajo la hipótesis, y las notas al lado son la razón de esa estimación. Un subjetivista puede leer el resultado como grados de creencia coherentes; un teórico del apoyo, como su mejor estimación de relaciones que no dependen de él. El cálculo es el mismo.</p>`,
  fuentes: ['climenhaga2024', 'keynes1921', 'jaynes2003', 'swinburne2004'] },

{ id: 'coherencia', titulo: 'La coherencia: el argumento del libro holandés',
  lema: 'Por qué los grados de creencia tienen que obedecer las reglas de la probabilidad.',
  cuerpo: `
<p>¿Por qué los grados de creencia deberían sumar 1, o seguir el teorema de Bayes? La respuesta clásica es de Ramsey (1926) y de Finetti (1937): tomá tu grado de creencia en A como el precio al que comprarías o venderías un boleto que paga 1 si A ocurre. Si esos precios violan los axiomas de la probabilidad, un apostador puede armarte un <b>libro holandés</b> (<i>Dutch book</i>): un conjunto de apuestas, cada una justa según vos, que juntas te hacen perder pase lo que pase.</p>
<p>Un ejemplo. Creés A con 0,6 y no-A también con 0,6. Pagás 0,60 por el boleto de A y 0,60 por el de no-A: pusiste 1,20, y como exactamente una de las dos ocurre, cobrás 1. Perdés 0,20 seguro, sin que el mundo tenga que hacer nada. La pérdida no viene de la mala suerte: viene de la incoherencia.</p>
<p>Hay una versión <b>diacrónica</b> (Lewis, publicada por Teller 1973): quien planea actualizar sus creencias de otra manera que condicionalizando, es decir, que pasar de P(H) a algo distinto de P(H | E) al aprender E, también puede ser explotado por una serie de apuestas en dos tiempos. Es el argumento estándar a favor de la regla de Bayes como regla de cambio.</p>
<p><b>Las objeciones.</b> Nadie apuesta así, y la prudencia de no aceptar apuestas no vuelve racional una creencia incoherente. Christensen (1996) responde que el libro holandés no muestra un riesgo práctico sino una <i>inconsistencia</i>: valorar de dos maneras lo mismo. Joyce (1998) da otra vía, sin apuestas: unos grados de creencia incoherentes están siempre <b>dominados en precisión</b>, porque existe otro reparto coherente que queda más cerca de la verdad en todos los mundos posibles. La coherencia, entonces, no es una convención contable: es la condición para no estar peor de lo necesario.</p>
<p class="app"><b>En esta app.</b> Si los priors que declarás no suman 100 %, la app no los rechaza: los reparte en proporción y lo muestra a la vista («declaraste 50 + 50 + 50 = 150 %…»). Lo que se conserva es lo que dijiste de cada hipótesis frente a las otras, que es lo único que un reparto coherente puede respetar.</p>`,
  fuentes: ['ramsey1926', 'definetti1937', 'teller1973', 'christensen1996', 'joyce1998'] },

{ id: 'estructura', titulo: 'La estructura de las probabilidades: el explicacionismo',
  lema: 'Qué probabilidades son básicas y cuáles se calculan a partir de otras (Climenhaga 2020).',
  cuerpo: `
<p>Así como el peso de un objeto depende de su masa y de la gravedad, algunas probabilidades dependen de otras. Climenhaga separa dos preguntas: la <b>estructural</b> (qué probabilidades son básicas) y la <b>sustantiva</b> (qué fija el valor de las básicas). Sin responder la primera, la segunda no sabe a qué aplicarse.</p>
<p>La <b>ortodoxia</b>, heredada de Kolmogorov, toma como básicas las probabilidades incondicionales de los mundos completos (las descripciones de estado) y define todo lo demás a partir de ellas. El <b>explicacionismo</b> responde distinto:</p>
<blockquote>Las probabilidades básicas son las de proposiciones atómicas condicionadas a sus explicaciones directas posibles.</blockquote>
<p>Se ordenan las variables por prioridad explicativa (causal o metafísica) en un grafo dirigido sin ciclos (una <b>red bayesiana</b>), y son básicas las probabilidades de cada nodo dados sus padres. En la urna: P(U1), P(U2), P(negra | U1), P(negra | U2). Todo lo demás, incluido el posterior, se calcula.</p>
<p>Seis razones a favor: encaja con la probabilidad como relación de apoyo; deja bien definidas probabilidades condicionales aunque las incondicionales no lo estén; las probabilidades que identifica como básicas son las que <b>vemos de inmediato</b> («una de tres bolas es negra»); describe cómo razonan de hecho científicos y filósofos; se integra con el cálculo de intervenciones de Pearl; y aplicado a ella, el principio de indiferencia no da resultados absurdos.</p>
<p>Consecuencia práctica: en el teorema de Bayes la hipótesis está <i>río arriba</i> del dato. Por eso es natural preguntar «si <i>H</i> fuera verdadera, ¿cuánto esperaría <i>E</i>?» y no «¿cuánto apoya <i>E</i> a <i>H</i>?»: la primera es básica, la segunda se calcula. Como escribe Pearl, los juicios humanos sobre pocas proposiciones son rápidos y fiables, y los juicios sobre conjunciones, lentos y vacilantes.</p>
<p class="app"><b>En esta app.</b> Por eso cada dato se pesa preguntando, hipótesis por hipótesis, qué tan esperable es. El posterior nunca se elige: se calcula.</p>`,
  fuentes: ['climenhaga2020', 'pearl1988', 'huemer2009'] },

{ id: 'priors', titulo: 'El problema de los priors',
  lema: 'De dónde sale la probabilidad de una hipótesis antes de los datos, y por qué el problema está mal planteado.',
  cuerpo: `
<p>El prior P(H | K) es la probabilidad de <i>H</i> dado el conocimiento de fondo <i>K</i>, antes de considerar el dato en cuestión. La objeción clásica al bayesianismo es que los priors son arbitrarios: cada uno pone el suyo y obtiene lo que quiere.</p>
<p>Climenhaga (2020) responde que la distinción entre prior y verosimilitud es <b>funcional, no intrínseca</b>: una misma probabilidad es prior en un cálculo y verosimilitud en otro. Lo que importa es si una probabilidad es básica o no. Y en los casos reales, el prior de casi cualquier hipótesis <b>no es básico</b>: depende de teorías explicativamente previas. El prior del darwinismo dependía de la edad de la Tierra; el prior de la resurrección depende de si hay Dios:</p>
<div class="formula"><span class="nw">P(R)</span> = <span class="nw">P(T)</span> · <span class="nw">P(R | T)</span> + <span class="nw">P(¬T)</span> · <span class="nw">P(R | ¬T)</span></div>
<p>Sólo las hipótesis sin nada explicativamente previo (las teorías globales) tienen un prior <b>intrínseco</b>, su probabilidad dada sólo la verdad lógica. Para estas:</p>
<ul>
<li><b>Swinburne</b>: la simplicidad. El teísmo postula una sola persona con propiedades en grado infinito, lo más simple posible; por eso su prior no es bajo.</li>
<li><b>Miller (2018)</b>: revisa cómo la filosofía de la ciencia mide la simplicidad y lo aplica al teísmo.</li>
<li><b>Poston (2020)</b>: sin apelar a la simplicidad, enumera las teorías globales con virtud explicativa (teísmo, naturalismo, axiarquismo) y concluye que cada una merece un prior no trivial. De ahí que poca evidencia empírica pueda mover mucho el resultado.</li>
</ul>
<p>La respuesta del «ahogamiento» (<i>swamping</i>), según la cual con suficiente evidencia los priors distintos convergen, vale sólo si se acuerdan las verosimilitudes, y eso es justo lo que suele estar en disputa.</p>
<p class="app"><b>En esta app.</b> Los priors se declaran a la vista, y el análisis de sensibilidad muestra el resultado con priors iguales: si la conclusión cambia mucho, la estaba decidiendo el prior y no la evidencia (disputationes, VII.2: la carga de la prueba <i>es</i> el prior). La presunción que reclama cada hipótesis se declara aparte: ver <a href="#enciclopedia/presuncion">La carga de la prueba y las presunciones</a>.</p>`,
  fuentes: ['climenhaga2020', 'swinburne2004', 'miller2018', 'poston2020', 'metodo'] },

{ id: 'presuncion', titulo: 'La carga de la prueba y las presunciones',
  lema: 'Quién pierde si la evidencia empata. En una cuenta bayesiana, eso es el prior, y se declara.',
  cuerpo: `
<p>«Que pruebe el que afirma» parece una regla de procedimiento, pero decide resultados: si la evidencia empata, gana quien no tenía la carga. Walton (2014) separa tres cosas que se confunden. La <b>carga de persuasión</b>: quién pierde si la evidencia empata. La <b>carga de producir evidencia</b>: quién tiene que poner algo sobre la mesa para que el tema se discuta. Y el <b>estándar de prueba</b> (más probable que no, más allá de toda duda razonable), que es independiente de las otras dos. La regla por defecto es que prueba el que afirma, con una excepción de equidad: no se le exige a una parte probar lo que sólo la otra puede saber.</p>
<p>Una <b>presunción</b> es una carga de persuasión puesta de antemano: se tiene por cierto algo mientras no se pruebe lo contrario. En la disputa entre tradiciones, casi todo el debate es una pelea por la carga antes de mirar un dato. El católico y el ortodoxo reclaman la presunción de la posesión (la Iglesia antigua estaba acá; que prueben que se fue); el protestante la da vuelta (lo que no está en la Escritura tiene que probarse).</p>
<p>En términos bayesianos, la carga de persuasión <b>es el prior</b>. Una presunción es un multiplicador sobre las razones de partida: decir «hasta que se pruebe lo contrario» es exigir que la evidencia supere ese multiplicador. Por eso una presunción que no se declara es la forma más eficaz de elegir la conclusión sin argumentarla: queda escondida en el punto de partida.</p>
<blockquote>Una regla que no se aplica con la misma vara a las tres tradiciones no es una regla: es un argumento.</blockquote>
<p class="app"><b>En esta app.</b> Cada hipótesis puede declarar la presunción que reclama, con su razón escrita y su fuerza: leve (×2), moderada (×4) o fuerte (×10) sobre las razones de su prior. Se aplica sólo si se la activa. La tarjeta muestra el resultado sin presunciones y con ésa sola; «Sensibilidad» muestra cada una por separado, y un aviso dice cuánto cambia la conclusión. En «Las tres tradiciones» vienen las tres escritas y apagadas, con la misma fuerza (disputationes, VII.2).</p>`,
  fuentes: ['walton2014', 'metodo'] },

{ id: 'indiferencia', titulo: 'El principio de indiferencia',
  lema: 'Sin razón para preferir una opción, repartir por igual. Y por qué no es tan simple.',
  cuerpo: `
<p>El principio dice: si la información no favorece ninguna de varias posibilidades, asignarles igual probabilidad. Su generalización es la <b>máxima entropía</b> (Jaynes): la distribución más pareja compatible con lo que se sabe.</p>
<p>El problema es la <b>partición</b>. Una fábrica produce cubos de lado entre 0 y 2 cm: ¿probabilidad de que el lado sea menor que 1? Indiferencia sobre el lado da ½; sobre el área (0 a 4) da ¼; sobre el volumen (0 a 8), ⅛ (van Fraassen). Las paradojas de Bertrand son de esta familia.</p>
<p>Climenhaga (2020) muestra que muchas de estas paradojas desaparecen si la indiferencia se aplica sólo a las <b>particiones explicativamente básicas</b>, nodo por nodo en una red, y no a los mundos completos (lo mismo había propuesto Huemer, 2009). Aplicada a los mundos completos, agregar una variable futura cambia la probabilidad de una pasada, lo que es absurdo.</p>
<p class="app"><b>En esta app.</b> El nivel «Equilibrio» y los priors iguales son el punto de referencia del análisis de sensibilidad, no una tesis sobre la verdad.</p>`,
  fuentes: ['vanfraassen1989', 'jaynes2003', 'huemer2009', 'climenhaga2020'] },

{ id: 'acumulativa', titulo: 'Evidencia acumulativa e independencia',
  lema: 'Muchos datos débiles pueden sumar mucho. Sólo si son de verdad distintos.',
  cuerpo: `
<p>Los factores de Bayes se multiplican cuando los datos son <b>condicionalmente independientes</b> dada cada hipótesis: conocida la verdad, uno no informa sobre el otro. Diez datos con factor 2 dan un factor de 1024. Así funciona un caso acumulativo.</p>
<p>Pero dos testigos que leyeron la misma fuente, diez especialistas de la misma escuela o cuatro cuestiones que derivan de una sola no son diez datos: son uno contado varias veces. Lo firme, según Claveau (2013) y Claveau y Grenier: dos fuentes totalmente independientes confirman más que dos totalmente dependientes. Lo que <i>no</i> es firme: en grados intermedios, más independencia no siempre da más confirmación. Bovens y Hartmann modelan con redes bayesianas a los testigos parcialmente fiables y muestran efectos parecidos.</p>
<p>Y la conjunción tiene costo: una hipótesis que necesita diez supuestos auxiliares plausibles es una conjunción improbable, porque las probabilidades se multiplican.</p>
<p class="app"><b>En esta app.</b> Cada dato declara su independencia: independiente (cuenta entero), parcialmente dependiente (su factor cuenta como su raíz cuadrada), mayormente redundante (a la quinta). Es un <b>atenuador heurístico</b>, no un teorema: el tratamiento exacto exige modelar la red de dependencias. Por defecto, ante la duda, dependiente: sobrestimar la independencia infla la confianza, y ése es el error caro (disputationes, VII.3). Cuando la dependencia tiene dirección (un dato gobierna a otro), lo exacto es declararla: ver «Primacía y estructura de la evidencia».</p>`,
  fuentes: ['claveau2013', 'claveau2017', 'bovens2003', 'metodo'] },

{ id: 'primacia', titulo: 'Primacía y estructura de la evidencia',
  lema: 'Hay datos que gobiernan a otros. Eso no se declara con un peso: se declara con una flecha.',
  cuerpo: `
<p>No toda la evidencia está al mismo nivel. En la disputa entre tradiciones, quien gana la regla de fe gana el canon, el desarrollo y la infalibilidad (disputationes, VII.3). La intuición es correcta; la pregunta es cómo entra en la cuenta sin abrirle la puerta al sesgo, porque cada uno tiende a declarar fundamental la cuestión que su tradición gana.</p>
<p><b>Un peso de importancia no es la respuesta.</b> Lo que un dato pesa ya está en su factor: importa en la medida en que una hipótesis lo espera mucho más que otra, y Good (1950) llama a eso, exactamente, el peso de la evidencia. Multiplicarlo además por una importancia declarada lo cuenta dos veces, y deja que la conclusión se elija por decreto. En una cuenta bayesiana, la importancia se gana en la verosimilitud, con la nota a la vista.</p>
<p><b>La primacía de verdad es estructural.</b> Que I.1 gobierne a I.2 significa que el canon no se evalúa suelto sino <i>dado</i> lo que ya mostró la regla de fe. La forma exacta es la regla de la cadena:</p>
<div class="formula"><span class="nw">P(E₁, E₂ | H)</span> = <span class="nw">P(E₁ | H)</span> · <span class="nw">P(E₂ | H, E₁)</span></div>
<p>La raíz se pesa primero; cada subordinado responde a «sabiendo ya la raíz, ¿cuánto más esperarías esto?». Si sólo repite a la raíz, su factor sale cerca de 1 sin ningún ajuste aparte. Es lo que hacen los diagramas de Wigmore, sistematizados por Schum (1994), y las redes bayesianas para argumentos legales de Fenton, Neil y Lagnado (2013), armadas con unas pocas estructuras básicas; y es el explicacionismo de Climenhaga (2020): lo básico es cada nodo dados sus padres.</p>
<p><b>Y la primacía se mide.</b> Qué dato fue decisivo no se declara de antemano: se ve después, en cuánto cambia el resultado si se lo quita. Es una tercera dimensión de la evidencia, junto al balance y al peso: lo que Joyce (2005) llama su resiliencia.</p>
<p class="app"><b>En esta app.</b> Cada dato puede declarar su raíz («Depende de»). Sus pesos se leen entonces sabiendo ya la raíz, y el exponente de independencia deja de aplicarse: la dependencia queda dentro de los pesos. El diagrama muestra la red, y cada nodo dice cuánto cambiaría el resultado sin él y sin lo que cuelga de él. En «Las tres tradiciones» vienen los bloques dirigidos de VII.3; el de la autoridad de Roma, que no tiene dirección, sigue como dependencia parcial.</p>`,
  fuentes: ['good1950', 'schum1994', 'fenton2013', 'climenhaga2020', 'joyce2005', 'metodo'] },

{ id: 'auxiliares', titulo: 'Hipótesis auxiliares y lo ad hoc',
  lema: 'Toda teoría puede salvarse de un dato adverso con un supuesto más. La pregunta es cuánto cuesta ese supuesto.',
  cuerpo: `
<p>Ninguna teoría predice sola: predice junto con supuestos auxiliares. Cuando un dato le es adverso, siempre se puede culpar a un auxiliar y dejar a salvo la teoría; es el problema de Duhem y Quine. La respuesta bayesiana es hacer explícito el auxiliar y repartir la culpa según las probabilidades (Howson y Urbach 2006; Strevens 2001 discute cómo hacerlo sin petición de principio).</p>
<p>La cuenta exacta es la <b>probabilidad total</b> sobre el auxiliar <i>A</i>:</p>
<div class="formula"><span class="nw">P(E | H)</span> = <span class="nw">P(A | H)</span>·<span class="nw">P(E | H, A)</span> + (1 − <span class="nw">P(A | H)</span>)·<span class="nw">P(E | H, ¬A)</span></div>
<p>Con el auxiliar, la hipótesis espera mucho el dato; sin él, poco. Cuánto la ayuda depende de P(A | H): qué tan probable es el auxiliar si la teoría es verdadera. Un auxiliar barato (de prior bajo) ayuda poco. Por eso un auxiliar no se cobra a costo cero.</p>
<p><b>Lo ad hoc.</b> Schindler (2018) da el criterio: un auxiliar es ad hoc cuando se introdujo para salvar a la teoría de un dato adverso <i>y</i> ni la teoría ni el trasfondo daban razones para él con independencia de ese dato. No basta con que haya llegado tarde: un auxiliar tardío que la teoría ya pedía no lo es. Hunt (2012) advierte que, en la práctica, «ad hoc» suele ser un juicio estético, y que un auxiliar tachado así puede rehabilitarse con datos posteriores; de ahí la necesidad de un criterio explícito y no de un rótulo. En términos bayesianos, el criterio se traduce así: P(A | H) se fija con lo que se sabía <i>antes</i> del dato que absorbe.</p>
<p>Cada tradición tiene el suyo: el <b>desarrollo doctrinal</b> (católica; Newman lo formula en 1845, frente a la historia), la <b>Iglesia invisible</b> (protestante; anterior a la Reforma, pero no su uso para absorber la discontinuidad visible), la <b>continuidad de la Tradición</b> (ortodoxa; tiene que dar cuenta de los cambios que ella misma registra). La pregunta es la misma para los tres.</p>
<p class="app"><b>En esta app.</b> Cada hipótesis declara sus auxiliares, con P(A | H) antes del dato, la pregunta de Schindler (¿la pedía la teoría antes?) y una nota. Un dato que el auxiliar absorbe se pesa dos veces, con él y sin él, y entra por la fórmula de arriba. La tarjeta dice cuánto quedaría la hipótesis sin el auxiliar; «Sensibilidad» lo muestra para cada uno, y si se lo marca ad hoc, un aviso lo señala (disputationes, VII.4).</p>`,
  fuentes: ['howson2006', 'strevens2001', 'schindler2018', 'hunt2012', 'metodo'] },

{ id: 'jeffrey', titulo: 'Evidencia incierta: la actualización de Jeffrey',
  lema: 'No todo dato es un hecho seguro. Se puede pesar lo que se cree del dato, no sólo el dato.',
  cuerpo: `
<p>La condicionalización común supone que el dato se aprende con certeza: después de verlo, P(E) = 1. Pero en historia, en exégesis o en testimonio, muchas veces lo que se tiene es una inclinación a creer que algo ocurrió: un texto con variantes, una datación discutida, un testigo de fiabilidad media. Tratar esos datos como seguros infla el resultado; descartarlos tira información.</p>
<p>Jeffrey (1965) propuso la regla para ese caso. Si la experiencia lleva la probabilidad del dato a <i>q</i>, sin decir nada más sobre las hipótesis, entonces P<sub>nueva</sub>(H) = <i>q</i>·P(H | E) + (1 − <i>q</i>)·P(H | ¬E). Con <i>q</i> = 1 es la condicionalización de siempre.</p>
<p>La regla tal cual tiene un problema conocido: no conmuta. Fijar P(E) a posteriori depende de cuánto se creía E antes, así que dos datos inciertos dan un resultado distinto según el orden. Field (1978) la reformuló en términos del peso de la experiencia misma (un factor sobre las razones, independiente del prior), y en esa forma conmuta (Wagner 2002). Es también lo que Pearl (1988) llama <b>evidencia virtual</b>: no se observa E, se observa un indicio de E.</p>
<p>En esa forma, si el indicio es <i>c</i> a 1 − <i>c</i> más esperable con E que sin E, la verosimilitud del dato bajo cada hipótesis pasa a ser <i>c</i>·P(E | H) + (1 − <i>c</i>)·(1 − P(E | H)). Se lee así: <i>c</i> es lo seguro que estarías del hecho si partieras de la indiferencia sobre él.</p>
<p class="app"><b>En esta app.</b> Cada dato declara su certeza: cierto (c = 1), casi cierto (0,95), muy probable (0,85), probable (0,7), dudoso (0,6). La fórmula de arriba entra en el producto como un factor más, así que el orden de los datos no cambia el resultado. Nunca por debajo de ½: tener razones para creer que el hecho <i>no</i> ocurrió es otro dato, y se carga como tal. La certeza no reemplaza a la independencia: un dato puede ser seguro y redundante, o único y dudoso.</p>`,
  fuentes: ['jeffrey1965', 'field1978', 'wagner2002', 'pearl1988'] },

{ id: 'desacuerdo', titulo: 'El desacuerdo entre evaluadores',
  lema: 'Si alguien igual de informado lee lo contrario en la misma evidencia, ¿qué hago con mi número?',
  cuerpo: `
<p>Hay tres respuestas. La <b>conciliacionista</b>: descubrir que un par epistémico (igual de informado, igual de capaz) cree lo contrario es razón para acercarse a su posición; en la versión fuerte de Matheson (2015), el peso de su opinión es igual al de la propia. La <b>permisivista</b> (Schoenfield 2014): a veces la misma evidencia admite más de una respuesta racional, y saber que una creencia vino de una influencia irrelevante (dónde se creció, qué escuela) no obliga siempre a abandonarla. Y la del <b>desacuerdo profundo</b>: cuando lo que se discute son los principios mismos de la evidencia (qué cuenta como autoridad, como fuente), no hay un estándar común contra el cual conciliar.</p>
<p>Dos correcciones a la conciliación. Primera: los evaluadores no son independientes si comparten escuela o maestro; diez patrólogos de una escuela son una voz, no diez (la misma lógica que la independencia de la evidencia). Segunda: el desacuerdo no tiene por qué llevar el número a 50 %; lo más honesto es que <b>ensanche la incertidumbre</b>, que muestre cuánto se discute.</p>
<p>Cómo combinar varias distribuciones en una es un problema clásico (Genest y Zidek 1986). La <b>media aritmética</b> de las probabilidades es la más intuitiva, pero no conmuta con la actualización: combinar y después aprender no da lo mismo que aprender y después combinar. La <b>media geométrica</b> (combinación logarítmica) sí, y por eso es la natural cuando se combinan verosimilitudes que después se multiplican.</p>
<p class="app"><b>En esta app.</b> Cada evaluador carga su propia lectura de la evidencia (sus P(E | H)), con su escuela. Tres modos. Por defecto, tu lectura queda al centro y el desacuerdo ensancha la banda del resultado. Con «peso igual» (Matheson), el centro es la media geométrica de las voces, una por escuela. O se ignoran las demás. La pestaña «Lecturas» muestra el resultado de cada una y dónde más discrepan (disputationes, VII.6).</p>`,
  fuentes: ['matheson2015', 'schoenfield2014', 'genest1986', 'metodo'] },

{ id: 'tasa-base', titulo: 'La falacia de la tasa base',
  lema: 'Confundir P(E | H) con P(H | E): el error bayesiano más común.',
  cuerpo: `
<p>Un test detecta el 90 % de los enfermos y da falso positivo en el 9 % de los sanos. La enfermedad afecta al 1 %. Alguien da positivo: la probabilidad de que esté enfermo no es 90 % sino alrededor de <b>9 %</b>. De cada 1000 personas, 9 enfermos dan positivo y 89 sanos también.</p>
<p>El error tiene dos caras. Ignorar el prior (la tasa base) y <b>confundir la inversa</b>: tomar «el test es positivo si estás enfermo» por «estás enfermo si el test es positivo». En tribunales se llama <i>falacia del fiscal</i>: «la probabilidad de esta coincidencia si el acusado es inocente es una en un millón» no es «la probabilidad de que sea inocente es una en un millón». El caso de Sally Clark (Reino Unido, 1999) es el ejemplo de manual.</p>
<p>Tversky y Kahneman lo mostraron con el problema del taxi: la mayoría ignora que el 85 % de los taxis son verdes y cree al testigo.</p>
<div data-ejemplo="taxi"></div>
<p class="app"><b>En esta app.</b> Las plantillas «Diagnóstico» y «El taxi del testigo» lo reproducen con números exactos.</p>`,
  fuentes: ['tversky1982', 'kahneman2011'] },

{ id: 'testimonio', titulo: 'El testimonio: Laplace, Condorcet y los testigos',
  lema: 'Lo que pesa un testimonio no es sólo lo confiable del testigo, sino cómo se equivocaría.',
  cuerpo: `
<p>Un testimonio T de que ocurrió E es un dato como cualquier otro. Su fuerza es la razón entre P(T | E), que el testigo lo diga si pasó, y P(T | ¬E), que lo diga si no pasó. La confiabilidad del testigo entra en las dos, pero no alcanza: el segundo término depende también de <i>cómo</i> se equivocaría.</p>
<p><b>Las urnas de Laplace</b> (1814). Un testigo que acierta 9 de cada 10 veces dice que de una urna de mil bolas numeradas salió la 79. Si se equivoca, la 79 es una entre las 999 que podría haber dicho: el error casi nunca cae ahí, y la probabilidad de que haya salido la 79 queda en 0,9, la del testigo. Ahora la urna tiene 999 bolas negras y una blanca, y el mismo testigo dice «blanca». Si se equivoca, siempre dice blanca. La cuenta da menos de 1 %:</p>
<div class="formula"><span class="frac"><span>0,9 · 0,001</span><span>0,9 · 0,001 + 0,1 · 0,999</span></span> ≈ 0,009</div>
<p>El mismo testigo, la misma frase, dos fuerzas muy distintas. Es la intuición de Hume sobre los milagros (un error es más probable que un hecho raro) y también la respuesta de Price (1767): un informe específico (la bola 79, la lotería que ganó tal número) puede vencer un prior bajísimo, porque es muy improbable que un error coincida justo con él.</p>
<div data-ejemplo="laplace"></div>
<p><b>Varios testigos.</b> El teorema del jurado de Condorcet (1785): si cada uno acierta con probabilidad mayor que ½ y <i>se equivocan independientemente</i>, la probabilidad de que acierte la mayoría tiende a 1 a medida que crecen. La condición fuerte es la independencia. Testigos que se copian, o que comparten la misma fuente o el mismo sesgo, no suman: Olsson (2005) muestra que la concordancia sólo aumenta la probabilidad cuando los testigos son, además de algo confiables, independientes entre sí.</p>
<p class="app"><b>En esta app.</b> Cada testimonio se carga como un dato: qué tan esperable es que se diga si el hecho ocurrió, y si no. La plantilla «El taxi del testigo» es el caso de Laplace en versión de tribunal. Si varios testimonios dependen de una misma fuente, se declara su dependencia (o su raíz, en el diagrama) y cuentan menos; si lo dudoso es el informe mismo, su certeza.</p>`,
  fuentes: ['laplace1814', 'price1767', 'hume1748', 'condorcet1785', 'olsson2005', 'earman2000'] },

{ id: 'evidencia-vieja', titulo: 'La evidencia vieja',
  lema: '¿Puede confirmar una teoría un dato que ya se conocía?',
  cuerpo: `
<p>Glymour (1980): si <i>E</i> ya se sabe, su probabilidad es 1, y entonces P(H | E) = P(H). Un dato conocido no confirmaría nada. Pero la órbita anómala de Mercurio, conocida desde hacía décadas, fue una de las mejores confirmaciones de la relatividad general.</p>
<p>Si las probabilidades son grados de creencia efectivos, el problema no tiene salida limpia. Si son <b>grados de apoyo</b>, desaparece: lo que se pregunta es cuánto apoya <i>E</i> a <i>H</i> dado el resto del conocimiento de fondo, sin <i>E</i>. Climenhaga (2024) usa casos de este tipo como argumento central a favor de la lectura de apoyo.</p>
<p>El problema no es técnico para la filosofía de la religión: <b>toda</b> la evidencia de la teología natural es vieja. Que existe un universo, que es ordenado, que hay conciencia y mal: todo se sabía antes de cualquier argumento.</p>`,
  fuentes: ['glymour1980', 'climenhaga2024'] },

{ id: 'imprecision', titulo: 'Probabilidades imprecisas e inescrutables',
  lema: 'Cuando no podemos fijar un número, y lo que eso cuesta.',
  cuerpo: `
<p>Keynes ya sostenía que no toda probabilidad es un número: a veces sólo podemos decir que una es mayor que otra, o ni eso. La versión contemporánea son los <b>grados de creencia imprecisos</b> (<i>imprecise credences</i>): representar el estado de evidencia con un intervalo en vez de un punto.</p>
<p>El caso filosóficamente más filoso es el <b>escepticismo teísta</b>. Van Inwagen y Bergmann responden al argumento bayesiano del mal (Draper) diciendo que P(mal | teísmo) es <b>inescrutable</b>: no sabemos qué razones tendría Dios, así que no sabemos qué predice el teísmo.</p>
<p>Climenhaga (2025) muestra el costo. Si la verosimilitud de una parte grande de la evidencia es inescrutable, el posterior del teísmo dada la evidencia total también lo es; y si es inescrutable, lo racional es el agnosticismo. Su título lo resume: <i>si no podemos saber qué predice el teísmo, no podemos saber si Dios existe</i>. La inescrutabilidad no se puede usar sólo donde conviene.</p>
<p class="app"><b>En esta app.</b> El nivel «Inescrutable» deja el punto central donde está y ensancha la banda de incertidumbre del resultado. Se ve el costo de Climenhaga en tiempo real: unos pocos datos inescrutables bastan para que la banda cubra casi todo.</p>
<p class="app">Entre el número exacto y lo inescrutable hay un término medio: el <b>rango propio</b>. Con el botón «Rango» del selector se marcan dos niveles («entre algo inesperado y esperable»): el cálculo usa el centro del intervalo y la banda del resultado va de un extremo al otro. Es la versión honesta de «no sé el número, pero sé que está por acá».</p>`,
  fuentes: ['keynes1921', 'climenhaga2025', 'draper1989'] },

{ id: 'creencia', titulo: 'Grado de creencia, creencia y fe',
  lema: 'Cuándo una probabilidad alta se vuelve creer, y qué tiene que ver con la fe.',
  cuerpo: `
<p>La <b>tesis lockeana</b>: creer <i>p</i> es tener un grado de creencia en <i>p</i> por encima de un umbral (digamos, 0,9). Choca con la <b>paradoja de la lotería</b> (Kyburg): de mil billetes creo de cada uno que no ganará, pero sé que alguno gana. Los umbrales verbales de esta app no resuelven la paradoja: nombran franjas de probabilidad y la actitud típica que les corresponde.</p>
<p>La acción depende de más que la probabilidad: depende de lo que está en juego. Una apuesta razonable con probabilidad 0,3 puede ser una imprudencia con 0,9 si el costo de fallar es enorme. Por eso «qué es racional creer» y «qué es racional hacer» son preguntas distintas.</p>
<p>Swinburne (<i>Faith and Reason</i>) distingue concepciones de la fe (como creencia, como confianza, como compromiso práctico) y sostiene que la fe que actúa sobre el supuesto de que Dios existe no exige que esa proposición supere un umbral alto de probabilidad. Sea cual sea la concepción, la pregunta probabilística sigue siendo previa: cuánto apoya la evidencia lo que se cree.</p>`,
  fuentes: ['kyburg1961', 'swinburneFR'] },

{ id: 'ibe', titulo: 'Bayes y la inferencia a la mejor explicación',
  lema: '¿Compiten, o una es la forma de la otra?',
  cuerpo: `
<p>La <b>inferencia a la mejor explicación</b> (IBE; Lipton 2004) concluye la hipótesis que mejor explicaría los datos: la más simple, la de mayor alcance, la menos ad hoc. Muchos argumentos de filosofía de la religión se presentan así.</p>
<p>Climenhaga sostiene que la explicación no compite con Bayes: <b>lo guía</b>. En «How Explanation Guides Confirmation» (2017) muestra cómo las consideraciones explicativas entran en la asignación de probabilidades. En «Inference to the Best Explanation Made Incoherent» (2017) argumenta que una IBE tomada como regla propia (ordenar hipótesis por bondad explicativa y tratar ese orden como orden de probabilidad) lleva a incoherencias. Y en 2020 da la pieza que faltaba: la estructura explicativa del mundo fija <i>cuáles</i> probabilidades son básicas.</p>
<p>El resultado es una síntesis: las virtudes explicativas importan, pero entran por los priors y las verosimilitudes, no como un premio que se suma después del cálculo.</p>`,
  fuentes: ['lipton2004', 'climenhaga2017a', 'climenhaga2017b', 'climenhaga2020'] },

{ id: 'sesgos', titulo: 'Sesgos, y para qué sirve el modo revelación',
  lema: 'El riesgo de cualquier herramienta bayesiana: ajustar los datos hasta que dé lo que uno quería.',
  cuerpo: `
<p>El teorema de Bayes es inmune al sesgo; quien carga los números no. El peligro específico es el <b>razonamiento hacia atrás</b>: mirar el resultado, no gustar de él y retocar una verosimilitud acá y otra allá hasta que cierre. Cada retoque parece razonable; la suma es un resultado elegido de antemano.</p>
<p>La ciencia conoce el remedio: el <b>ciego</b> y el <b>prerregistro</b>. Se fijan los criterios antes de ver los datos, y el análisis se hace sin saber qué grupo es cuál.</p>
<p class="app"><b>En esta app.</b> El modo revelación aplica las dos cosas. Mientras está sellado, se ocultan el posterior, la trayectoria y la fuerza de cada dato; se pesa un dato por vez, mirándolo a él y no al total. Antes de revelar, se declara una intuición. Y si después de revelar se cambia algo, el cambio queda en una bitácora a la vista. No elimina el sesgo en los insumos (eso sólo lo hace la nota que justifica cada número, revisable por otro), pero elimina el más fácil.</p>
<p><b>Calibración personal.</b> Cada revelación deja un punto: tu intuición declarada contra lo que dieron tus propios pesos. Con varios casos aparece la tendencia: si los puntos caen bajo la diagonal, tu intuición va más segura que lo que tus razones sostienen (el exceso de confianza que estudian Kahneman y Tversky); si caen sobre ella, más cauta. No dice cuál de los dos acierta, sino dónde mirar: lo que la intuición sabía y no se cargó como dato, o lo que pesó en ella y no resistiría una nota.</p>
<p>La otra defensa es la <b>simetría</b>: una regla que no se aplica con la misma vara a todas las hipótesis no es una regla, es un argumento (disputationes, metodo.md).</p>`,
  fuentes: ['kahneman2011', 'metodo'] },

{ id: 'calibracion', titulo: 'La calibración: cuándo un 70 % acierta el 70 %',
  lema: 'Un juicio probabilístico se puede evaluar, aunque cada caso sea único.',
  cuerpo: `
<p>Alguien está <b>calibrado</b> si, de todas las cosas a las que les dio 70 %, ocurre más o menos el 70 %. Una sola predicción no se puede juzgar así (un 70 % que falla no estaba mal), pero muchas sí. Dawid (1982) mostró que un bayesiano coherente espera estar calibrado respecto de sus propias predicciones; si lo está de hecho es otra cuestión, que sólo responde la experiencia.</p>
<p>La medida clásica es la <b>puntuación de Brier</b> (1950), el promedio de (p − resultado)², donde el resultado vale 1 si ocurrió y 0 si no. Premia a la vez estar calibrado y discriminar: decir 50 % a todo está calibrado y no sirve para nada.</p>
<p>Los estudios coinciden en un sesgo: <b>el exceso de confianza</b>. Lichtenstein, Fischhoff y Phillips (1982) reunieron los resultados de dos décadas: cuando la gente se declara segura al 90 %, acierta bastante menos que eso. Tetlock y Gardner (2015) mostraron que la calibración se entrena: con predicciones registradas y retroalimentación, los mejores pronosticadores corrigen su escala.</p>
<p>En filosofía y en historia rara vez se sabe después quién tenía razón, así que no hay calibración contra la verdad. Queda una más modesta, que sí está al alcance: comparar el juicio de conjunto (la intuición) con el que sale de pesar dato por dato. Si siempre divergen en la misma dirección, alguno de los dos está sesgado.</p>
<p class="app"><b>En esta app.</b> Antes de cada revelación se declara una intuición. La Revelación muestra «Tu calibración»: un punto por caso, intuición contra cálculo, con la diagonal donde coinciden. Bajo la diagonal, la intuición fue más segura que lo que los pesos sostienen; sobre ella, más cauta. Cuenta sólo la primera revelación de cada caso: las siguientes ya se hicieron sabiendo el resultado. Ver también <a href="#enciclopedia/sesgos">Sesgos, y para qué sirve el modo revelación</a>.</p>`,
  fuentes: ['dawid1982', 'brier1950', 'lichtenstein1982', 'tetlock2015'] }
  ]
},
{
  id: 'contextos', titulo: 'Contextos',
  entradas: [

{ id: 'cotidiano', titulo: 'En la vida cotidiana',
  lema: 'Bayes sin fórmulas: el médico, el juez, el pronóstico del tiempo.',
  cuerpo: `
<p>Todos actualizamos creencias con evidencia, casi siempre sin números. El bayesianismo es una explicitación de lo que el buen juicio ya hace, y una corrección de sus fallas típicas.</p>
<ul>
<li><b>Diagnóstico.</b> El médico parte de lo frecuente en su población (prior), y cada síntoma sube o baja cada diagnóstico según lo esperable que sea en él. «Cuando oigas cascos, pensá en caballos, no en cebras» es una regla sobre priors.</li>
<li><b>Testimonio.</b> Cuánto creer a alguien depende de qué tan probable sería que lo diga si fuera cierto y si fuera falso. El testigo interesado no es mentiroso: su testimonio tiene un factor más bajo.</li>
<li><b>Tribunales.</b> El estándar «más allá de toda duda razonable» es un umbral de posterior; «más probable que no», otro. Y la falacia del fiscal es la tasa base olvidada.</li>
<li><b>Opiniones sobre personas.</b> Una primera impresión es un prior; la honestidad bayesiana exige dejar que los hechos posteriores la muevan, y en proporción a lo que discriminan.</li>
</ul>
<p>Dos máximas salen directo del teorema: <b>la evidencia extraordinaria se necesita para lo improbable</b> (prior bajo pide factor alto), y <b>lo que una hipótesis explica igual de bien que su rival no prueba nada</b> (factor 1).</p>`,
  fuentes: ['tversky1982', 'howson2006'] },

{ id: 'ciencia', titulo: 'En la ciencia: confirmación, Duhem y auxiliares',
  lema: 'Una teoría nunca predice sola, y eso tiene consecuencias.',
  cuerpo: `
<p>En la teoría bayesiana de la confirmación, <i>E</i> confirma <i>H</i> si P(H | E) > P(H). Hay varias medidas de <i>cuánto</i> (diferencia, razón, verosimilitud), y no son equivalentes: ver <a href="#enciclopedia/medidas">Medidas de confirmación</a>.</p>
<p><b>El problema de Duhem.</b> Una teoría predice sólo junto con supuestos auxiliares (instrumentos, condiciones, teorías de fondo). Si la predicción falla, ¿cae la teoría o un auxiliar? La respuesta bayesiana (Howson y Urbach) es explicitar los auxiliares y sumar sobre ellos; la culpa se reparte según los priors y las verosimilitudes.</p>
<p><b>Lo ad hoc.</b> Una auxiliar es ad hoc cuando se introdujo para salvar la teoría de un dato adverso <i>y</i> ni la teoría ni el trasfondo daban razones para ella independientemente de ese dato (Schindler 2018). Una auxiliar tardía que la teoría ya pedía no lo es. En términos bayesianos: su prior debe fijarse por lo que se sabía <i>antes</i> del dato que absorbe; si sólo el dato la motiva, no se cobra a costo cero.</p>
<p class="app"><b>En esta app.</b> Ver <a href="#enciclopedia/auxiliares">Hipótesis auxiliares y lo ad hoc</a>.</p>`,
  fuentes: ['howson2006', 'climenhaga2013', 'schindler2018'] },

{ id: 'historia', titulo: 'En la historia: testimonio, silencio y fuentes',
  lema: 'El historiador pesa fuentes como el juez pesa testigos.',
  cuerpo: `
<p>Los criterios de la crítica histórica son juicios de verosimilitud encubiertos (para el testimonio en particular, ver <a href="#enciclopedia/testimonio">El testimonio</a>). El <i>criterio de vergüenza</i>: un dato incómodo para quien lo transmite es más esperable si es verdadero que si fue inventado. La <i>atestación múltiple</i>: sólo vale si las fuentes son independientes (ver <a href="#enciclopedia/acumulativa">Evidencia acumulativa</a>).</p>
<p><b>El argumento del silencio</b> (McGrew 2014). Que una fuente calle es evidencia, pero su fuerza es la razón entre P(silencio | no existía) y P(silencio | existía). El teorema garantiza la dirección; la magnitud sale de cuánto esperábamos que la fuente hablara. Tres controles: las explicaciones rivales del silencio, la calibración contra silencios análogos donde sabemos que la cosa existía, y los supuestos encadenados, que multiplican su improbabilidad.</p>
<p class="app"><b>En esta app.</b> Un argumento del silencio no entra como «no hay evidencia» sino como un dato con su factor, por defecto débil, y con las explicaciones rivales a la vista, en su descripción o en una nota (disputationes, VII.1).</p>`,
  fuentes: ['mcgrew2014', 'metodo'] },

{ id: 'filosofia', titulo: 'En filosofía: argumentos C-inductivos y casos acumulativos',
  lema: 'Swinburne: un argumento no tiene que probar para contar.',
  cuerpo: `
<p>Swinburne (2004) distingue tres clases de argumentos buenos:</p>
<ul>
<li><b>Deductivo válido</b>: las premisas implican la conclusión.</li>
<li><b>P-inductivo</b>: las premisas hacen la conclusión <i>probable</i> (más de ½).</li>
<li><b>C-inductivo</b>: las premisas <i>suman</i> a la probabilidad de la conclusión, aunque no la vuelvan probable.</li>
</ul>
<p>Casi ningún argumento filosófico serio es P-inductivo por sí solo, y por eso el «este argumento no prueba nada» suele errar el blanco: un argumento C-inductivo contribuye aunque no pruebe. La pregunta correcta es si un conjunto de argumentos C-inductivos, juntos, constituye uno P-inductivo. Eso es un <b>caso acumulativo</b>, y es exactamente lo que calcula esta app.</p>
<p>La contracara también es de Swinburne: un argumento C-inductivo en contra resta. Un caso acumulativo honesto tiene que cargar los datos que cuentan en contra con el mismo cuidado que los que cuentan a favor.</p>`,
  fuentes: ['swinburne2004'] },

{ id: 'metafisica', titulo: 'En metafísica: teorías globales',
  lema: 'Comparar visiones del mundo enteras con la misma balanza.',
  cuerpo: `
<p>Las teorías metafísicas globales (teísmo, naturalismo, axiarquismo, idealismo) son hipótesis sobre la explicación última de todo. Se las puede pesar como cualquier hipótesis, con tres peculiaridades:</p>
<ul>
<li><b>No tienen nada explicativamente previo</b>, así que su prior es intrínseco: depende de su contenido, no de otras teorías (Climenhaga 2020). De ahí la importancia de la simplicidad (Swinburne, Miller) o de la enumeración de alternativas viables (Poston).</li>
<li><b>Su evidencia es toda la evidencia</b>: que haya algo, que sea ordenado, que haya conciencia, valor, mal. El requisito de evidencia total impide elegir sólo los datos convenientes.</li>
<li><b>Su evidencia es vieja</b> (ver <a href="#enciclopedia/evidencia-vieja">La evidencia vieja</a>).</li>
</ul>
<p>Oppy (2006) propone otra vía: comparar teorías por sus virtudes teóricas (simplicidad, alcance, ajuste con los datos) sin números. La diferencia con el enfoque bayesiano es menor de lo que parece: las mismas virtudes, sin la obligación de hacerlas consistentes entre sí.</p>
<p>Poston (2020) agrega una consecuencia: si sólo hay unas pocas teorías globales viables, cada una tiene un prior no trivial, y entonces <b>poca evidencia empírica puede mover mucho</b> el posterior.</p>`,
  fuentes: ['poston2020', 'miller2018', 'swinburne2004', 'oppy2006', 'climenhaga2020'] },

{ id: 'religion-teismo', titulo: 'En religión I: los argumentos teístas',
  lema: 'Cosmológico, diseño, ajuste fino, conciencia, moral, deseo: cada uno como un factor de Bayes.',
  cuerpo: `
<p>Leídos de forma bayesiana, los argumentos clásicos dejan de ser demostraciones que triunfan o fracasan y pasan a ser datos con un factor:</p>
<ul>
<li><b>Cosmológico.</b> P(existe un universo contingente | teísmo) contra lo mismo bajo naturalismo. Swinburne: un agente con razones para crear lo hace más esperable que un hecho bruto.</li>
<li><b>Ajuste fino.</b> El caso más trabajado. Collins (2009) lo formula con una versión restringida del principio de verosimilitud: un universo que permite la vida es mucho más esperable con un diseñador que en un universo único sin él. El mismo capítulo responde a las objeciones de Sober (ver <a href="#enciclopedia/sober">La crítica de Sober</a>). Swinburne (2005) agrega que el teísmo tiene un prior alto por simplicidad y que, dada la forma de las leyes, sólo un ajuste fino permite cuerpos humanoides. Donahue responde a tres argumentos de que el ajuste sería evidencia <i>en contra</i> del diseño.</li>
<li><b>Conciencia y moral.</b> Datos que el naturalismo tendría que esperar con baja probabilidad si no se reducen a lo físico.</li>
<li><b>Deseo.</b> Simek (2022) pasa por Bayes el argumento de C. S. Lewis («si encuentro en mí un deseo que nada en este mundo puede satisfacer…») y muestra que el enfoque permite saltear la disputa sobre si esos deseos son naturales o artificiales.</li>
<li><b>Experiencia religiosa.</b> Principio de credulidad (Swinburne): lo que parece ser, probablemente es, salvo razones en contra. Pesa poco y es derrotable.</li>
</ul>
<p class="app"><b>En esta app.</b> La plantilla «¿Existe Dios?» trae estos datos con las razones de cada lado en su descripción y todas las expectativas en «Indiferente»: el peso lo pone quien la usa.</p>`,
  fuentes: ['swinburne2004', 'swinburne2005', 'collins2009', 'donahue', 'simek2022'] },

{ id: 'religion-mal', titulo: 'En religión II: el mal, el ocultamiento y el escepticismo teísta',
  lema: 'Los argumentos en contra, con la misma balanza.',
  cuerpo: `
<p><b>Del argumento lógico al evidencial.</b> El argumento lógico del mal (Dios y el mal son incompatibles) está casi abandonado. Rowe (1979) lo vuelve evidencial: hay males que no parecen servir a ningún bien. Draper (1989) le da forma bayesiana: el patrón de dolor y placer que observamos es más esperable bajo la <i>hipótesis de indiferencia</i> (la naturaleza no es fruto de agentes benévolos ni malévolos) que bajo el teísmo.</p>
<p>La estructura, en la presentación de Climenhaga (2025):</p>
<div class="formula">(1) <span class="nw">P(E | T&K)</span> &lt; <span class="nw">P(E | ¬T&K)</span> &nbsp;⇒&nbsp; (2) <span class="nw">P(T | E&K)</span> &lt; <span class="nw">P(T | K)</span></div>
<p>(2) es matemática; todo se juega en (1). Tres respuestas: una <b>teodicea</b> sube P(E | T) dando razones por las que Dios permitiría ese mal; se <b>acepta (1)</b> y se sostiene que otros datos lo compensan; o se declara P(E | T) <b>inescrutable</b> (escepticismo teísta). Climenhaga muestra que la tercera sale cara: arrastra al posterior del teísmo a la inescrutabilidad y, con él, al agnosticismo.</p>
<p><b>El ocultamiento</b> (Schellenberg 1993): un Dios perfectamente amoroso haría su existencia accesible a todo el que la busca sin resistencia; hay buscadores sinceros que no la encuentran; luego el ocultamiento es evidencia en contra. Es otro dato con su factor.</p>`,
  fuentes: ['rowe1979', 'draper1989', 'climenhaga2025', 'schellenberg1993'] },

{ id: 'religion-milagros', titulo: 'En religión III: milagros y resurrección',
  lema: 'Hume, Earman, y por qué el prior de un milagro no es un número suelto.',
  cuerpo: `
<p><b>Hume</b> (1748): un milagro es una violación de las leyes de la naturaleza, y la experiencia uniforme que establece esas leyes es la prueba más fuerte posible; ningún testimonio puede superarla, salvo que su falsedad fuera más milagrosa que el hecho. Leído en clave bayesiana, es una tesis sobre el prior: tan bajo que ningún factor alcanza.</p>
<p><b>Earman</b> (2000), agnóstico, concluye que el argumento de Hume es un «fracaso abyecto» en sus propios términos: la máxima de Hume, bien formalizada, es una trivialidad bayesiana, y la tesis fuerte no se sigue. Testimonios <i>independientes</i> múltiples pueden, en principio, superar cualquier prior no nulo.</p>
<p><b>McGrew y McGrew</b> (2009) arman el caso acumulativo de la resurrección con tres hechos: el testimonio de las mujeres sobre la tumba vacía y el Resucitado (W), el de los discípulos (D) y la conversión de Pablo (P). Estiman sus factores de Bayes en 10², 10³⁹ y 10³; multiplicados, 10⁴⁴, bastarían para vencer un prior de 10⁻⁴⁰. Ellos mismos señalan los dos puntos discutibles: que los textos sean en general confiables, y la independencia entre los hechos, que en D, admiten, casi seguro falla (pp. 630–631).</p>
<p>El explicacionismo agrega una precisión: el prior de la resurrección <b>no es básico</b>. Depende de si hay Dios y de si Dios tendría razones para levantar a Jesús:</p>
<div class="formula"><span class="nw">P(R | K)</span> = <span class="nw">P(T | K)</span> · <span class="nw">P(R | T&K)</span> + <span class="nw">P(¬T | K)</span> · <span class="nw">P(R | ¬T&K)</span></div>
<p>Quien discute el prior de la resurrección está, casi siempre, discutiendo el teísmo.</p>
<p class="app"><b>En esta app.</b> La plantilla «La resurrección de Jesús» enfrenta cinco hipótesis con siete datos y deja el prior en tus manos.</p>`,
  fuentes: ['hume1748', 'earman2000', 'mcgrew2009', 'climenhaga2020'] },

{ id: 'tradiciones', titulo: 'Entre tradiciones cristianas',
  lema: 'Las reglas de disputationes para pesar a católicos, ortodoxos y protestantes con la misma vara.',
  cuerpo: `
<p>Cuando las hipótesis son tres tradiciones que comparten casi todo, la mayor parte de la evidencia tiene factor 1: el teísmo, la resurrección, la experiencia religiosa común. Lo que discrimina es poco, y está repartido en cuestiones que dependen unas de otras. Las reglas del eje VII de disputationes, en una línea cada una:</p>
<ol>
<li><b>Silencio</b> (VII.1). Entra como un factor declarado, por defecto débil, con las explicaciones rivales del silencio a la vista. Cada tradición usa el silencio contra las otras y lo excusa en casa.</li>
<li><b>Carga de la prueba</b> (VII.2, <a href="#enciclopedia/presuncion">ver</a>). La carga de persuasión <i>es</i> el prior. Priors simétricos y explícitos; la presunción que reclama cada una («la Iglesia antigua estaba acá», «lo que no está en la Escritura hay que probarlo») se activa como ajuste declarado, y se mira cuánto cambia.</li>
<li><b>Independencia</b> (VII.3, <a href="#enciclopedia/primacia">ver</a>). Quien gana la regla de fe gana el canon, la infalibilidad y el desarrollo. Contar el eje I como cuatro datos es contar uno cuatro veces.</li>
<li><b>Auxiliares elásticos</b> (VII.4, <a href="#enciclopedia/auxiliares">ver</a>). El desarrollo doctrinal, la Iglesia invisible, la continuidad de la Tradición: cada uno se cobra con el prior que su teología le daba <i>antes</i> del dato que absorbe. Y se cobra igual a los tres.</li>
<li><b>Experiencia religiosa</b> (VII.5). Cuenta para lo común, no para lo que divide, salvo una asimetría mostrada.</li>
<li><b>Desacuerdo entre expertos</b> (VII.6). Conciliacionismo moderado; diez especialistas de una escuela son una voz; el desacuerdo ensancha la incertidumbre en lugar de llevarla a 50 %. Ver <a href="#enciclopedia/desacuerdo">El desacuerdo entre evaluadores</a>.</li>
<li><b>Conversiones</b> (VII.7). No son evidencia. Las razones del converso sí, en su cuestión.</li>
</ol>
<p><b>Lo abierto.</b> Si el conocimiento de Dios es ascético antes que discursivo (VIII.4, la objeción apofática), este método entero mide algo, pero no lo que dice medir.</p>`,
  fuentes: ['metodo', 'mcgrew2014', 'walton2014', 'claveau2013', 'schindler2018', 'tucker2013', 'matheson2015'] },

{ id: 'sober', titulo: 'La crítica de Sober: verosimilitudes sin priors, y el diseño',
  lema: 'Si los priors no se pueden fijar, ¿alcanza con comparar verosimilitudes?',
  cuerpo: `
<p>El <b>verosimilitudismo</b> (<i>likelihoodism</i>) responde que sí. Su principio es la ley de la verosimilitud (Hacking 1965; Royall 1997): E favorece a H<sub>1</sub> sobre H<sub>2</sub> si y sólo si P(E | H<sub>1</sub>) > P(E | H<sub>2</sub>), y la razón entre ambas mide cuánto. No dice qué creer al final: dice hacia dónde empuja el dato. El ejemplo de Sober es el eclipse de 1919: que los datos de Eddington son más esperables con la relatividad general que con la mecánica de Newton se ve sin preguntar por el prior de ninguna de las dos (Sober 2019, §2.10). Sober (2008, 2019) lo defiende para los casos en que no hay priors que se puedan justificar, que en su opinión son muchos de los que importan.</p>
<p>Aplicado al <b>argumento del diseño</b> (Sober 2019), la crítica es doble.</p>
<p><b>Las verosimilitudes del diseño no están dadas.</b> Una hipótesis casi nunca le asigna probabilidad a un dato sola: hace falta un supuesto auxiliar (es la tesis de Duhem, extendida a lo probabilístico, §4.2). El ejemplo es de cocina: el mozo avisa que alguien pidió avena, y te preguntás si fue Juana o José. Si no sabés qué suele desayunar cada uno, no podés decir a quién favorece el pedido. Inventar el supuesto («a Juana le encanta la avena») no sirve: con el contrario, el dato favorecería al otro. El auxiliar tiene que justificarse <b>independientemente</b>, y eso pide dos cosas (§4.3): que su justificación no suponga verdadera a ninguna de las hipótesis en juego, y que no dependa del dato mismo (si no, cualquier dato encaja con cualquier hipótesis). Para el diseño, el auxiliar son los fines del diseñador: sin evidencia independiente sobre qué querría Dios, P(E | diseño) queda sin valor. Es la exigencia de las <a href="#enciclopedia/auxiliares">hipótesis auxiliares</a> de esta enciclopedia.</p>
<p><b>El efecto de selección de la observación.</b> Sober lo explica con la red de Eddington: si pescás con una red de agujeros grandes, que todos los peces sean de más de 25 cm no favorece «todos los del lago son grandes» sobre «la mitad lo son», porque la red no deja ver otra cosa. Con el ajuste fino pasaría lo mismo: dado que estamos vivos para observar, sólo podríamos observar constantes aptas para la vida, con Dios o por azar (§5.3). La objeción clásica es el pelotón de fusilamiento de Leslie (1989): quien sobrevive a los tiradores tiene evidencia de que decidieron perdonarlo, aunque sólo vivo pudiera notarlo. Sober responde que los casos difieren: estar vivo antes del disparo deja abierta la decisión del pelotón, mientras que estar vivo ya fija que las constantes son las adecuadas; el ajuste fino se parece a la red, no al pelotón (§5.4–5.6). Weisberg (2005) y Collins (2009) discuten esta respuesta. Sober mismo concede que otra formulación (que las leyes permitan la vida sólo en un rango estrecho de valores) no sufre el efecto de selección, aunque sí el problema de los fines de Dios.</p>
<p>Del lado bayesiano, la lección se acepta a medias: el factor de Bayes es justamente la parte verosimilitudista del cálculo, y ponerlo aparte es útil. Pero sin priors no hay respuesta a la pregunta que interesa (¿qué es más probable?), y declararlos, aun con una banda ancha, es mejor que callarlos.</p>
<p class="app"><b>En esta app.</b> La fuerza de cada dato es verosimilitudista: compara cuánto lo espera cada hipótesis, sin mirar priors. «Sensibilidad» muestra el resultado con priors iguales al lado del tuyo, y el punto de quiebre dice cuánto tendría que cambiar el prior para dar vuelta el resultado. Los fines del diseñador, o cualquier supuesto que una hipótesis necesite para esperar un dato, van como auxiliares con su propia probabilidad, y la pregunta de Schindler («¿la pedía la teoría antes del dato?») es la segunda exigencia de Sober.</p>`,
  fuentes: ['sober2019', 'sober2008', 'hacking1965', 'royall1997', 'leslie1989', 'weisberg2005', 'collins2009'] },

{ id: 'limites', titulo: 'Límites y objeciones',
  lema: 'Lo que el bayesianismo no hace, y dónde se discute que lo haga.',
  cuerpo: `
<ul>
<li><b>Precisión ilusoria.</b> Un 73,4 % calculado a partir de estimaciones gruesas no es más exacto que ellas. Por eso esta app trabaja con franjas y muestra bandas.</li>
<li><b>La hipótesis comodín.</b> El teorema exige hipótesis que agoten las posibilidades. Si la verdadera no está en la lista, el cálculo reparte la probabilidad entre las falsas (Shimony). Conviene agregar una hipótesis «otra» cuando el espacio no está cerrado.</li>
<li><b>Omnisciencia lógica.</b> El cálculo supone que sabemos todas las consecuencias de lo que sabemos. Nadie las sabe.</li>
<li><b>Basura entra, basura sale.</b> El teorema transmite fielmente lo que se le da. Su valor está en obligar a dar cada insumo por separado, con su razón.</li>
<li><b>La objeción apofática.</b> Si lo que se pesa no se deja pesar (si Dios no es una hipótesis entre otras), el método se aplica a una imagen de la pregunta, no a la pregunta.</li>
</ul>
<p>Ninguna de estas objeciones favorece a una alternativa no bayesiana que haga mejor lo mismo: casi todas se aplican igual a cualquier razonamiento sobre evidencia incierta. Lo que el bayesianismo agrega es hacerlas visibles.</p>`,
  fuentes: ['shimony1970', 'howson2006'] }
  ]
},
{
  id: 'herramienta', titulo: 'La herramienta',
  entradas: [

{ id: 'escalas', titulo: 'Las escalas',
  lema: 'Qué significa e implica cada umbral, y qué número entra al cálculo.',
  cuerpo: '<div data-escalas></div>',
  fuentes: ['kent1964', 'jeffreys1939', 'kass1995', 'climenhaga2025', 'metodo'] },

{ id: 'uso', titulo: 'Cómo se usa',
  lema: 'De las hipótesis a la revelación, en seis pasos.',
  cuerpo: `
<ol>
<li><b>Las hipótesis.</b> Excluyentes entre sí y, de ser posible, exhaustivas. Si el espacio no está cerrado, agregá una «otra». Cada una con su color.</li>
<li><b>Los priors.</b> Antes de cualquier dato: ¿qué tan probable es cada una dado sólo el conocimiento de fondo? Se eligen en la escala de probabilidad o con un número. Si no suman 1, se renormalizan: lo que cuenta es la proporción.</li>
<li><b>Los datos.</b> Uno por vez. Para cada hipótesis, la pregunta es siempre la misma: <i>si esta fuera verdadera, ¿cuánto esperaría encontrar esto?</i></li>
<li><b>Las notas.</b> Cada dato lleva sus razones escritas: «+ Nota» agrega un pensamiento fechado (por qué este peso, qué te hace dudar, qué leíste), con una referencia si hace falta. El valor del ejercicio no está en el número final: está en que cada número tenga su razón visible y revisable.</li>
<li><b>La independencia.</b> Si el dato comparte fuente, escuela o premisa con otro, declaralo.</li>
<li><b>La revelación.</b> En modo revelación el resultado queda sellado hasta que lo pidas. Se declara antes una intuición, y lo que cambies después queda registrado.</li>
</ol>
<p>Los casos se guardan en este navegador. Para guardarlos fuera o compartirlos, exportalos como archivo.</p>`,
  fuentes: [] },

{ id: 'fuentes', titulo: 'Fuentes',
  lema: 'Toda la bibliografía citada en la enciclopedia.',
  cuerpo: '<div data-fuentes></div>',
  fuentes: [] }
  ]
}
];
