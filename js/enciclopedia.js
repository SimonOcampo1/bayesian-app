/* La enciclopedia. Precisa y fácil de leer. Base: Climenhaga (2020, 2024,
   2025), Swinburne (2003, 2004, 2005), McGrew y McGrew (2009), Miller (2018),
   Poston (2020), Earman (2000), Simek (2022) y las reglas de
   disputationes/docs/metodo.md.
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
  swinburne2003: 'Swinburne, R. (2003). The Resurrection of God Incarnate. Oxford: Clarendon Press. Apéndice: «Formalizing the argument», pp. 204–215.',
  christopoulos2025: 'Christopoulos, T. (2025, 22 de mayo). Paulogia… It’s time to stop (full response). Inspiring Philosophy (blog). https://www.inspiringphilosophy.com/blog/paulogiaits-time-to-stop',
  shimony1970: 'Shimony, A. (1970). Scientific inference. En R. Colodny (Ed.), The Nature and Function of Scientific Theories (pp. 79–172). University of Pittsburgh Press.'
};

var ENCICLOPEDIA = [
{
  id: 'fundamentos', titulo: 'Fundamentos',
  entradas: [

{ id: 'teorema', titulo: 'El teorema de Bayes',
  lema: 'Cómo debe cambiar la probabilidad de una hipótesis cuando aparece un dato.',
  cuerpo: `
<p>Llamemos <i>H</i> a una hipótesis y <i>E</i> a un dato. El teorema dice:</p>
<div class="formula"><span class="nw">P(H | E)</span> = <span class="frac"><span><span class="nw">P(H)</span> · <span class="nw">P(E | H)</span></span><span><span class="nw">P(E)</span></span></span></div>
<p>El denominador, P(E), es lo esperable que era el dato en general. Si las hipótesis rivales <i>H</i><sub>1</sub>…<i>H</i><sub>n</sub> se excluyen entre sí y cubren todas las posibilidades, se calcula sumando lo que aporta cada una:</p>
<div class="formula"><span class="nw">P(E)</span> = Σ<sub>i</sub> <span class="nw">P(H<sub>i</sub>)</span> · <span class="nw">P(E | H<sub>i</sub>)</span></div>
<p>Hay tres piezas. El <b>prior</b>, P(H), es lo probable que era la hipótesis antes de mirar <i>E</i>. La <b>verosimilitud</b>, P(E | H), es lo esperable que sería <i>E</i> si <i>H</i> fuera verdadera. El <b>posterior</b>, P(H | E), es lo probable que queda <i>H</i> después de tener en cuenta <i>E</i>.</p>
<p>Dicho en una frase: <b>un dato confirma una hipótesis en la medida en que ella lo esperaba más que sus rivales.</b> Que <i>H</i> «explique» <i>E</i> no alcanza. Importa cuánto mejor lo explica que las alternativas, y de dónde partía cada una.</p>
<p>El teorema se deduce en dos líneas de los axiomas de la probabilidad, así que nadie lo discute. Lo que se discute es qué significan sus números y de dónde salen. Lo publicó Richard Price en 1763, a partir de un manuscrito que Thomas Bayes dejó al morir; Laplace le dio su forma general.</p>
<p class="ejemplo"><b>Ejemplo.</b> Se elige una urna tirando una moneda. U1 tiene 1 bola negra y 2 blancas; U2, 2 negras y 1 blanca. Sacamos una bola y es negra. Entonces P(U1 | negra) = (½ · ⅓) / (½ · ⅓ + ½ · ⅔) = ⅓.</p>
<div data-ejemplo="urna"></div>`,
  fuentes: ['bayes1763', 'howson2006', 'climenhaga2020'] },

{ id: 'odds', titulo: 'Razones, factor de Bayes y peso de la evidencia',
  lema: 'La forma del teorema que separa lo que uno trae de lo que aporta el dato.',
  cuerpo: `
<p>Cuando se comparan dos hipótesis, P(E) aparece arriba y abajo y se cancela. Queda la <b>forma de razones</b> (<i>odds</i>):</p>
<div class="formula"><span class="frac"><span><span class="nw">P(H<sub>1</sub> | E)</span></span><span><span class="nw">P(H<sub>2</sub> | E)</span></span></span> = <span class="frac"><span><span class="nw">P(H<sub>1</sub>)</span></span><span><span class="nw">P(H<sub>2</sub>)</span></span></span> × <span class="frac"><span><span class="nw">P(E | H<sub>1</sub>)</span></span><span><span class="nw">P(E | H<sub>2</sub>)</span></span></span></div>
<p>Se lee así: razones finales = razones de partida × <b>factor de Bayes</b>. El factor mide la fuerza del dato, y sólo la del dato: cuántas veces más lo esperaba una hipótesis que la otra. Si vale 1, el dato no distingue entre ellas, por llamativo que parezca.</p>
<p>Si varios datos son independientes dada cada hipótesis, sus factores se multiplican, y sus logaritmos se suman. Turing y Good llamaron a ese logaritmo <b>peso de la evidencia</b>. Cada dato agrega o quita peso y el resultado es la suma, igual que en una balanza.</p>
<p>Esta forma es útil porque muestra dónde está el desacuerdo. Dos personas pueden discrepar en el prior y coincidir en el factor. Si discrepan en el prior, discutir los datos no las va a acercar; si discrepan en el factor, discutir el prior tampoco.</p>
<p>Para poner en palabras la fuerza de un factor (débil, moderada, fuerte…) se usa la escala de Jeffreys en la versión de Kass y Raftery. Está en <a href="#enciclopedia/escalas">Las escalas</a>.</p>`,
  fuentes: ['good1950', 'jeffreys1939', 'kass1995'] },

{ id: 'medidas', titulo: 'Medidas de confirmación: cuánto apoya un dato',
  lema: 'Decir que un dato confirma es fácil. Decir cuánto confirma, no tanto.',
  cuerpo: `
<p>La definición cualitativa es simple: <i>E</i> confirma <i>H</i> si P(H | E) > P(H). Para medir <i>cuánto</i> la confirma hay varias opciones, y no dan lo mismo. Las tres más usadas son estas:</p>
<div class="formula"><i>d</i> = <span class="nw">P(H | E)</span> − <span class="nw">P(H)</span></div>
<div class="formula"><i>r</i> = <span class="frac"><span><span class="nw">P(H | E)</span></span><span><span class="nw">P(H)</span></span></span> = <span class="frac"><span><span class="nw">P(E | H)</span></span><span><span class="nw">P(E)</span></span></span></div>
<div class="formula"><i>l</i> = <span class="frac"><span><span class="nw">P(E | H)</span></span><span><span class="nw">P(E | ¬H)</span></span></span></div>
<p>La <b>diferencia</b> <i>d</i> mide cuántos puntos se movió la probabilidad. La <b>razón</b> <i>r</i>, por cuánto se multiplicó. La <b>verosimilitud</b> <i>l</i> es el factor de Bayes de H contra su negación, y su logaritmo es el peso de la evidencia de Good (ver <a href="#enciclopedia/odds">Razones, factor de Bayes y peso de la evidencia</a>).</p>
<p>Estas medidas pueden ordenar los casos de manera distinta. Un dato puede mover a una hipótesis más que a otra según <i>d</i> y menos según <i>l</i>, porque <i>d</i> depende del prior (cerca de 0 o de 1 no queda lugar para moverse) y <i>l</i> no. Fitelson (1999) mostró que varios resultados clásicos de la teoría de la confirmación, como los de la conjunción irrelevante o la variedad de la evidencia, valen con unas medidas y fallan con otras. A eso se lo llama <b>sensibilidad a la medida</b>, y obliga a quien dice «este dato confirma más que aquel» a aclarar con qué medida lo dice. Good y Fitelson defienden <i>l</i> como medida de la fuerza de la evidencia. Crupi, Tentori y Gonzalez (2007) compararon las medidas por sus propiedades formales y por cómo se ajustan a los juicios de la gente, y Climenhaga (2013) señaló un problema en una variante de la diferencia.</p>
<p class="app"><b>En esta app.</b> Se usan dos medidas, porque se hacen dos preguntas distintas. La <b>fuerza</b> de un dato (nula, débil, moderada…) es una verosimilitud: el factor entre la hipótesis que más lo espera y la que menos. No depende de los priors ni de los demás datos, y dice cuánto discrimina el dato. La <b>influencia</b> y la sensibilidad por dato son diferencias: cuántos puntos se mueve la hipótesis que va ganando si se quita el dato o se lo pesa un escalón distinto. Dicen cuánto pesó ese dato en este caso concreto.</p>`,
  fuentes: ['fitelson1999', 'good1950', 'crupi2007', 'climenhaga2013'] },

{ id: 'epistemica', titulo: 'Probabilidad epistémica: ¿grados de apoyo o de creencia?',
  lema: 'Qué queremos decir cuando decimos que una hipótesis es «probable dada la evidencia».',
  cuerpo: `
<p>Hay dos clases de probabilidad que conviene no mezclar. La <b>probabilidad física</b> es un rasgo del mundo, como la de que un átomo se desintegre en cierto plazo. La <b>probabilidad epistémica</b> es la de una hipótesis <i>dada cierta evidencia</i>. Sobre qué es esta segunda hay tres respuestas clásicas:</p>
<ul>
<li><b>Grados de creencia</b>, en el bayesianismo subjetivo de Ramsey y de Finetti. La probabilidad es lo que un agente de hecho cree, con la única exigencia de que sea coherente. Dos personas con la misma evidencia pueden diferir sin que ninguna se equivoque.</li>
<li><b>Grados de creencia racional</b>, en el bayesianismo objetivo de Jaynes o J. Williamson. La probabilidad es lo que <i>debería</i> creer alguien con esa evidencia, y se le suman restricciones como el principio de indiferencia.</li>
<li><b>Grados de apoyo</b>, en Keynes, Carnap, Swinburne o T. Williamson. La probabilidad es una relación entre proposiciones: cuánto apoya <i>B</i> a <i>A</i>. La implicación lógica es el caso extremo, el apoyo total.</li>
</ul>
<p><b>Climenhaga (2024)</b> defiende la tercera. Para él, P(A | B) es el grado en que <i>B</i> apoya a <i>A</i>, y ese grado no depende de ninguna mente. Fija qué grado de creencia es racional, pero no es él mismo un grado de creencia. Su argumento principal viene de la <b>evidencia vieja</b>. Todo el tiempo razonamos sobre cuánto apoya a una hipótesis nueva un dato que ya conocíamos, y eso sería incoherente si las probabilidades fueran lo que efectivamente creemos (ver <a href="#enciclopedia/evidencia-vieja">La evidencia vieja</a>).</p>
<p>La lectura como apoyo no obliga a casarse con una postura en otros debates. Es compatible con que haya varias funciones de apoyo admisibles o una sola, con valores precisos o imprecisos, y con apoyos a priori o empíricos. Lo único que fija es de qué se está hablando: de relaciones entre proposiciones, no de estados mentales.</p>
<p class="app"><b>En esta app.</b> Cada número que cargás se lee como una <i>estimación</i> de cuán esperable es el dato bajo la hipótesis, y las notas de al lado dan la razón de esa estimación. Un subjetivista puede leer el resultado como grados de creencia coherentes, y un teórico del apoyo, como su mejor estimación de relaciones que no dependen de él. El cálculo es el mismo para los dos.</p>`,
  fuentes: ['climenhaga2024', 'keynes1921', 'jaynes2003', 'swinburne2004'] },

{ id: 'coherencia', titulo: 'La coherencia: el argumento del libro holandés',
  lema: 'Por qué los grados de creencia tienen que respetar las reglas de la probabilidad.',
  cuerpo: `
<p>¿Por qué tendrían que sumar 1 tus grados de creencia, o actualizarse según el teorema de Bayes? La respuesta clásica es de Ramsey (1926) y de Finetti (1937). Pensá tu grado de creencia en A como el precio que pagarías por un boleto que paga 1 si A ocurre, y al que también lo venderías. Si esos precios violan los axiomas de la probabilidad, un apostador puede armarte un <b>libro holandés</b> (<i>Dutch book</i>): una serie de apuestas que te parecen justas una por una y que, juntas, te hacen perder pase lo que pase.</p>
<p>Un ejemplo. Creés A con 0,6 y también creés no-A con 0,6. Pagás entonces 0,60 por el boleto de A y otros 0,60 por el de no-A. Pusiste 1,20 y, como exactamente una de las dos cosas va a ocurrir, cobrás 1. Perdés 0,20 seguro, haga lo que haga el mundo. La pérdida no viene de la mala suerte sino de la incoherencia.</p>
<p>Hay también una versión <b>diacrónica</b>, de Lewis, que publicó Teller (1973). Supongamos que alguien planea, al enterarse de E, pasar de P(H) a algo distinto de P(H | E). A esa persona también se la puede explotar, con apuestas en dos tiempos. Es el argumento habitual a favor de la regla de Bayes como regla para cambiar de creencias.</p>
<p><b>Las objeciones.</b> Nadie apuesta así en la vida real, y negarse a apostar no vuelve racional una creencia incoherente. Christensen (1996) responde que el libro holandés no señala un riesgo práctico sino una <i>inconsistencia</i>: valorar de dos maneras la misma cosa. Joyce (1998) ofrece otro camino, sin apuestas. Muestra que unos grados de creencia incoherentes están siempre <b>dominados en precisión</b>: hay otro reparto coherente que queda más cerca de la verdad en todos los mundos posibles. La coherencia no es entonces una convención contable. Es la condición para no estar peor de lo necesario.</p>
<p class="app"><b>En esta app.</b> Si tus priors no suman 100 %, la app no los rechaza. Los reparte en proporción y te muestra la cuenta («declaraste 50 + 50 + 50 = 150 %…»). Así se conserva lo que dijiste de cada hipótesis frente a las otras, que es lo único que un reparto coherente puede respetar.</p>`,
  fuentes: ['ramsey1926', 'definetti1937', 'teller1973', 'christensen1996', 'joyce1998'] },

{ id: 'estructura', titulo: 'La estructura de las probabilidades: el explicacionismo',
  lema: 'Qué probabilidades son básicas y cuáles se calculan a partir de otras (Climenhaga 2020).',
  cuerpo: `
<p>El peso de un objeto depende de su masa y de la gravedad. De la misma manera, algunas probabilidades dependen de otras. Climenhaga separa dos preguntas. La <b>estructural</b> es cuáles probabilidades son básicas. La <b>sustantiva</b> es qué fija el valor de esas básicas. Mientras no se responda la primera, la segunda no sabe sobre qué trabajar.</p>
<p>La respuesta <b>ortodoxa</b>, que viene de Kolmogorov, toma como básicas las probabilidades de los mundos posibles completos (las «descripciones de estado») y define todo lo demás a partir de ellas. El <b>explicacionismo</b> responde otra cosa:</p>
<blockquote>Las probabilidades básicas son las de proposiciones atómicas condicionadas a sus explicaciones directas posibles.</blockquote>
<p>En la práctica, se ordenan las variables según qué explica a qué (causal o metafísicamente) en un grafo dirigido sin ciclos, una <b>red bayesiana</b>. Las probabilidades básicas son las de cada nodo dados sus padres. En el ejemplo de la urna son P(U1), P(U2), P(negra | U1) y P(negra | U2). Todo lo demás, posterior incluido, se calcula a partir de ellas.</p>
<p>Climenhaga da seis razones a favor. Encaja con la probabilidad entendida como apoyo. Deja bien definidas las probabilidades condicionales aunque las incondicionales no lo estén. Las probabilidades que toma como básicas son las que <b>vemos de inmediato</b> («una de tres bolas es negra»). Describe cómo razonan de hecho científicos y filósofos. Se integra con el cálculo de intervenciones de Pearl. Y, aplicado a esa estructura, el principio de indiferencia deja de dar resultados absurdos.</p>
<p>La consecuencia práctica es que, en el teorema de Bayes, la hipótesis está <i>río arriba</i> del dato. Por eso resulta natural preguntar «si <i>H</i> fuera verdadera, ¿cuánto esperaría <i>E</i>?» y no «¿cuánto apoya <i>E</i> a <i>H</i>?»: la primera probabilidad es básica, la segunda se calcula. Pearl lo dice así: nuestros juicios sobre pocas proposiciones son rápidos y confiables, y los juicios sobre conjunciones, lentos y vacilantes.</p>
<p class="app"><b>En esta app.</b> Por eso cada dato se pesa preguntando, hipótesis por hipótesis, cuán esperable es. El posterior nunca se elige: se calcula.</p>`,
  fuentes: ['climenhaga2020', 'pearl1988', 'huemer2009'] },

{ id: 'priors', titulo: 'El problema de los priors',
  lema: 'De dónde sale la probabilidad de una hipótesis antes de los datos, y por qué el problema suele estar mal planteado.',
  cuerpo: `
<p>El prior P(H | K) es la probabilidad de <i>H</i> dado el conocimiento de fondo <i>K</i>, antes de considerar el dato en cuestión. La objeción clásica al bayesianismo es que los priors son arbitrarios: cada uno pone el que quiere y obtiene el resultado que buscaba.</p>
<p>Climenhaga (2020) responde que la diferencia entre prior y verosimilitud es <b>de función, no de naturaleza</b>. Una misma probabilidad hace de prior en un cálculo y de verosimilitud en otro. Lo que importa es si una probabilidad es básica o se calcula. Y en los casos reales, el prior de casi cualquier hipótesis <b>no es básico</b>, porque depende de teorías que la explican desde antes. El prior del darwinismo dependía de la edad de la Tierra. El prior de la resurrección depende de si hay Dios:</p>
<div class="formula"><span class="nw">P(R)</span> = <span class="nw">P(T)</span> · <span class="nw">P(R | T)</span> + <span class="nw">P(¬T)</span> · <span class="nw">P(R | ¬T)</span></div>
<p>Sólo las hipótesis que no tienen nada detrás que las explique, las teorías globales, tienen un prior <b>intrínseco</b>: su probabilidad dada únicamente la verdad lógica. Para fijarlo hay tres propuestas:</p>
<ul>
<li><b>Swinburne</b> apela a la simplicidad. El teísmo postula una sola persona con propiedades en grado infinito, lo más simple posible, y por eso su prior no es bajo.</li>
<li><b>Miller (2018)</b> revisa cómo mide la simplicidad la filosofía de la ciencia y aplica esos criterios al teísmo.</li>
<li><b>Poston (2020)</b> no recurre a la simplicidad. Enumera las teorías globales con virtud explicativa (teísmo, naturalismo, axiarquismo) y concluye que cada una merece un prior apreciable. Por eso poca evidencia empírica puede mover mucho el resultado.</li>
</ul>
<p>Se suele responder que con suficiente evidencia los priors distintos terminan convergiendo (el «ahogamiento» o <i>swamping</i> de los priors). Pero eso sólo vale si todos están de acuerdo en las verosimilitudes, y justamente eso es lo que suele estar en discusión.</p>
<p class="app"><b>En esta app.</b> Los priors se declaran a la vista, y el análisis de sensibilidad muestra cómo quedaría el resultado con priors iguales. Si la conclusión cambia mucho, la estaba decidiendo el prior y no la evidencia (disputationes, VII.2: la carga de la prueba <i>es</i> el prior). La presunción que reclama cada hipótesis se declara aparte; ver <a href="#enciclopedia/presuncion">La carga de la prueba y las presunciones</a>.</p>`,
  fuentes: ['climenhaga2020', 'swinburne2004', 'miller2018', 'poston2020', 'metodo'] },

{ id: 'presuncion', titulo: 'La carga de la prueba y las presunciones',
  lema: 'Quién pierde si la evidencia empata. En una cuenta bayesiana eso es el prior, y hay que declararlo.',
  cuerpo: `
<p>«Que pruebe el que afirma» parece una simple regla de procedimiento, pero decide resultados: si la evidencia empata, gana el que no tenía la carga. Walton (2014) distingue tres cosas que suelen confundirse. La <b>carga de persuasión</b> dice quién pierde si la evidencia empata. La <b>carga de producir evidencia</b> dice quién tiene que poner algo sobre la mesa para que el tema siquiera se discuta. Y el <b>estándar de prueba</b> (más probable que no, más allá de toda duda razonable) es independiente de las otras dos. Por defecto prueba el que afirma, con una excepción de equidad: a una parte no se le exige probar lo que sólo la otra puede saber.</p>
<p>Una <b>presunción</b> es una carga de persuasión fijada de antemano: algo se tiene por cierto mientras no se pruebe lo contrario. En la disputa entre tradiciones cristianas, buena parte del debate es una pelea por la carga antes de mirar un solo dato. El católico y el ortodoxo reclaman la presunción de la posesión: la Iglesia antigua estaba acá, que prueben que se fue. El protestante la da vuelta: lo que no está en la Escritura es lo que hay que probar.</p>
<p>En términos bayesianos, la carga de persuasión <b>es el prior</b>. Una presunción funciona como un multiplicador sobre las razones de partida, y decir «hasta que se pruebe lo contrario» equivale a exigir que la evidencia supere ese multiplicador. Por eso una presunción que no se declara es la manera más eficaz de elegir la conclusión sin argumentarla: queda escondida en el punto de partida.</p>
<blockquote>Una regla que no se aplica con la misma vara a las tres tradiciones no es una regla: es un argumento.</blockquote>
<p class="app"><b>En esta app.</b> Cada hipótesis puede declarar la presunción que reclama, con su razón por escrito y una fuerza: leve (×2), moderada (×4) o fuerte (×10) sobre las razones de su prior. Sólo se aplica si la activás. La tarjeta muestra el resultado sin presunciones y con esa sola, «Sensibilidad» muestra cada una por separado, y un aviso dice cuánto cambia la conclusión. En «Las tres tradiciones» vienen las tres escritas, apagadas y con la misma fuerza (disputationes, VII.2).</p>`,
  fuentes: ['walton2014', 'metodo'] },

{ id: 'indiferencia', titulo: 'El principio de indiferencia',
  lema: 'Si no hay razón para preferir una opción, repartir por igual. Parece simple, y no lo es.',
  cuerpo: `
<p>El principio dice que si la información no favorece a ninguna de varias posibilidades, hay que darles a todas la misma probabilidad. Su generalización es la <b>máxima entropía</b> de Jaynes: elegir la distribución más pareja que sea compatible con lo que se sabe.</p>
<p>El problema es elegir sobre qué repartir, la <b>partición</b>. Una fábrica hace cubos de lado entre 0 y 2 cm. ¿Qué probabilidad hay de que el lado mida menos de 1 cm? Si repartimos por igual sobre el lado, da ½. Si repartimos sobre el área (de 0 a 4 cm²), da ¼. Sobre el volumen (de 0 a 8 cm³), ⅛. El ejemplo es de van Fraassen, y las paradojas de Bertrand son de la misma familia.</p>
<p>Climenhaga (2020) muestra que muchas de estas paradojas desaparecen si la indiferencia se aplica sólo a las <b>particiones explicativamente básicas</b>, nodo por nodo dentro de una red, y no a los mundos completos. Huemer (2009) había propuesto algo parecido. Si se la aplica a los mundos completos, pasa algo absurdo: agregar una variable sobre el futuro cambia la probabilidad de un hecho pasado.</p>
<p class="app"><b>En esta app.</b> El nivel «Equilibrio» y los priors iguales son el punto de referencia del análisis de sensibilidad. No son una tesis sobre cuál es la verdad.</p>`,
  fuentes: ['vanfraassen1989', 'jaynes2003', 'huemer2009', 'climenhaga2020'] },

{ id: 'acumulativa', titulo: 'Evidencia acumulativa e independencia',
  lema: 'Muchos datos débiles pueden sumar mucho, pero sólo si son de verdad distintos.',
  cuerpo: `
<p>Los factores de Bayes se multiplican cuando los datos son <b>condicionalmente independientes</b> dada cada hipótesis, es decir, cuando, sabiendo cuál es la verdadera, un dato no dice nada sobre el otro. Diez datos con factor 2 dan un factor total de 1024. Así funciona un caso acumulativo.</p>
<p>Ahora bien, dos testigos que leyeron la misma fuente, diez especialistas de la misma escuela o cuatro cuestiones que se derivan de una sola no son diez datos. Son uno contado varias veces. Claveau (2013) y Claveau y Grenier (2019) muestran algo firme: dos fuentes del todo independientes confirman más que dos del todo dependientes. Y muestran algo menos intuitivo: en grados intermedios, más independencia no siempre da más confirmación. Bovens y Hartmann modelan con redes bayesianas a testigos parcialmente confiables y encuentran efectos parecidos.</p>
<p>La conjunción, además, tiene un costo. Una hipótesis que necesita diez supuestos auxiliares, cada uno plausible, es una conjunción improbable, porque las probabilidades se multiplican.</p>
<p class="app"><b>En esta app.</b> Cada dato declara su independencia. Si es independiente, cuenta entero. Si es parcialmente dependiente, su factor cuenta como su raíz cuadrada; si es mayormente redundante, como su raíz quinta. Es un <b>atenuador heurístico</b>, no un teorema, porque el tratamiento exacto exige modelar la red de dependencias. Ante la duda, por defecto, se lo toma como dependiente: sobrestimar la independencia infla la confianza, y ése es el error caro (disputationes, VII.3). Cuando la dependencia tiene dirección (un dato gobierna a otro), lo exacto es declararla; ver <a href="#enciclopedia/primacia">Primacía y estructura de la evidencia</a>.</p>`,
  fuentes: ['claveau2013', 'claveau2017', 'bovens2003', 'metodo'] },

{ id: 'primacia', titulo: 'Primacía y estructura de la evidencia',
  lema: 'Hay datos que gobiernan a otros. Eso no se declara con un peso, sino con una flecha.',
  cuerpo: `
<p>No toda la evidencia está al mismo nivel. En la disputa entre tradiciones, quien gana la cuestión de la regla de fe gana también el canon, el desarrollo y la infalibilidad (disputationes, VII.3). La intuición es correcta. La pregunta es cómo meterla en la cuenta sin abrirle la puerta al sesgo, porque cada uno tiende a declarar fundamental la cuestión que gana su tradición.</p>
<p><b>Un peso de importancia no es la solución.</b> Lo que pesa un dato ya está en su factor: importa en la medida en que una hipótesis lo espera mucho más que otra, y eso es exactamente lo que Good (1950) llama peso de la evidencia. Si además se lo multiplica por una importancia declarada, se lo cuenta dos veces, y la conclusión queda elegida por decreto. En una cuenta bayesiana, la importancia se gana en la verosimilitud, con la nota a la vista.</p>
<p><b>La primacía es una cuestión de estructura.</b> Que I.1 gobierne a I.2 quiere decir que el canon no se evalúa suelto, sino <i>dado</i> lo que ya mostró la regla de fe. La forma exacta de decirlo es la regla de la cadena:</p>
<div class="formula"><span class="nw">P(E₁, E₂ | H)</span> = <span class="nw">P(E₁ | H)</span> · <span class="nw">P(E₂ | H, E₁)</span></div>
<p>Primero se pesa la raíz. Después, cada dato que depende de ella responde a otra pregunta: «sabiendo ya la raíz, ¿cuánto más esperarías esto?». Si sólo repite lo que dice la raíz, su factor sale cerca de 1 sin necesidad de ningún ajuste aparte. Es lo que hacen los diagramas de Wigmore, sistematizados por Schum (1994), y las redes bayesianas para argumentos judiciales de Fenton, Neil y Lagnado (2013), que se arman con unas pocas estructuras básicas. Y es también el explicacionismo de Climenhaga (2020): lo básico es cada nodo dados sus padres.</p>
<p><b>Y la primacía se mide.</b> Qué dato fue decisivo no se declara de antemano. Se ve después, mirando cuánto cambia el resultado si se lo quita. Es una tercera dimensión de la evidencia, además de hacia dónde inclina y de cuánto pesa: lo que Joyce (2005) llama su resiliencia.</p>
<p class="app"><b>En esta app.</b> Cada dato puede declarar su raíz con «Depende de». Sus pesos se leen entonces sabiendo ya la raíz, y deja de aplicarse el atenuador de independencia, porque la dependencia ya está dentro de los pesos. El diagrama muestra la red, y cada nodo dice cuánto cambiaría el resultado sin él y sin lo que cuelga de él. En «Las tres tradiciones» vienen los bloques dirigidos de VII.3. El de la autoridad de Roma, que no tiene una dirección clara, sigue como dependencia parcial.</p>`,
  fuentes: ['good1950', 'schum1994', 'fenton2013', 'climenhaga2020', 'joyce2005', 'metodo'] },

{ id: 'auxiliares', titulo: 'Hipótesis auxiliares y lo ad hoc',
  lema: 'Toda teoría puede salvarse de un dato adverso con un supuesto más. La pregunta es cuánto cuesta ese supuesto.',
  cuerpo: `
<p>Ninguna teoría predice sola: siempre lo hace junto con supuestos auxiliares. Por eso, cuando un dato le es adverso, siempre se puede culpar a algún auxiliar y dejar a salvo la teoría. Es el problema de Duhem y Quine. La respuesta bayesiana consiste en hacer explícito el auxiliar y repartir la culpa según las probabilidades (Howson y Urbach 2006; Strevens 2001 discute cómo hacerlo sin caer en una petición de principio).</p>
<p>La cuenta exacta es la <b>probabilidad total</b> sobre el auxiliar <i>A</i>:</p>
<div class="formula"><span class="nw">P(E | H)</span> = <span class="nw">P(A | H)</span>·<span class="nw">P(E | H, A)</span> + (1 − <span class="nw">P(A | H)</span>)·<span class="nw">P(E | H, ¬A)</span></div>
<p>Con el auxiliar, la hipótesis espera mucho el dato; sin él, poco. Cuánto la ayuda depende de P(A | H), es decir, de qué tan probable es el auxiliar si la teoría es verdadera. Un auxiliar poco probable ayuda poco. Por eso no sale gratis.</p>
<p><b>Lo ad hoc.</b> Schindler (2018) propone un criterio: un auxiliar es ad hoc cuando se lo introdujo para salvar a la teoría de un dato adverso <i>y</i> ni la teoría ni el conocimiento de fondo daban razones para él con independencia de ese dato. Llegar tarde no basta: un auxiliar tardío que la teoría ya pedía no es ad hoc. Hunt (2012) advierte que en la práctica «ad hoc» suele ser un juicio estético, y que un auxiliar tachado así puede quedar rehabilitado por datos posteriores. Por eso hace falta un criterio explícito y no un rótulo. En términos bayesianos, el criterio queda así: P(A | H) se fija con lo que se sabía <i>antes</i> del dato que el auxiliar absorbe.</p>
<p>Cada tradición tiene el suyo. La católica, el <b>desarrollo doctrinal</b>, que Newman formula en 1845 frente a la historia. La protestante, la <b>Iglesia invisible</b>, una idea anterior a la Reforma, aunque no su uso para absorber la discontinuidad visible. La ortodoxa, la <b>continuidad de la Tradición</b>, que tiene que dar cuenta de los cambios que ella misma registra. A las tres se les hace la misma pregunta.</p>
<p class="app"><b>En esta app.</b> Cada hipótesis declara sus auxiliares, con P(A | H) fijada antes del dato, la pregunta de Schindler (¿la teoría ya lo pedía?) y una nota. Un dato que el auxiliar absorbe se pesa dos veces, con él y sin él, y entra por la fórmula de arriba. La tarjeta dice cuánto quedaría la hipótesis sin el auxiliar, «Sensibilidad» lo muestra para cada uno, y si lo marcás como ad hoc, un aviso lo señala (disputationes, VII.4).</p>`,
  fuentes: ['howson2006', 'strevens2001', 'schindler2018', 'hunt2012', 'metodo'] },

{ id: 'jeffrey', titulo: 'Evidencia incierta: la actualización de Jeffrey',
  lema: 'No todo dato es un hecho seguro. Se puede pesar también cuánto se cree en el dato.',
  cuerpo: `
<p>La actualización común supone que el dato se conoce con certeza: después de verlo, P(E) = 1. En historia, en exégesis o con testimonios, muchas veces lo que se tiene es apenas una inclinación a creer que algo pasó: un texto con variantes, una datación discutida, un testigo medianamente confiable. Tratar esos datos como seguros infla el resultado, y descartarlos tira información.</p>
<p>Jeffrey (1965) propuso una regla para estos casos. Si la experiencia lleva la probabilidad del dato a <i>q</i>, y no dice nada más sobre las hipótesis, entonces P<sub>nueva</sub>(H) = <i>q</i>·P(H | E) + (1 − <i>q</i>)·P(H | ¬E). Con <i>q</i> = 1 se vuelve a la actualización de siempre.</p>
<p>Así formulada, la regla tiene un problema conocido: el orden importa. Fijar P(E) después de la experiencia depende de cuánto se creía E antes, de modo que dos datos inciertos dan resultados distintos según cuál se procese primero. Field (1978) la reformuló en términos del peso de la experiencia misma, como un factor sobre las razones que no depende del prior, y en esa forma el orden deja de importar (Wagner 2002). Es lo que Pearl (1988) llama <b>evidencia virtual</b>: no se observa E, se observa un indicio de E.</p>
<p>En esa versión, si el indicio es <i>c</i> a 1 − <i>c</i> más esperable con E que sin E, la verosimilitud del dato bajo cada hipótesis pasa a ser <i>c</i>·P(E | H) + (1 − <i>c</i>)·(1 − P(E | H)). Se puede leer <i>c</i> como lo seguro que estarías del hecho si partieras sin ninguna inclinación sobre él.</p>
<p class="app"><b>En esta app.</b> Cada dato declara su certeza: cierto (c = 1), casi cierto (0,95), muy probable (0,85), probable (0,7) o dudoso (0,6). La fórmula de arriba entra en el producto como un factor más, así que el orden de los datos no cambia el resultado. Nunca baja de ½, porque tener razones para creer que el hecho <i>no</i> ocurrió es otro dato y se carga aparte. Certeza e independencia son cosas distintas: un dato puede ser seguro y redundante, o único y dudoso.</p>`,
  fuentes: ['jeffrey1965', 'field1978', 'wagner2002', 'pearl1988'] },

{ id: 'desacuerdo', titulo: 'El desacuerdo entre evaluadores',
  lema: 'Si alguien igual de informado lee lo contrario en la misma evidencia, ¿qué hago con mi número?',
  cuerpo: `
<p>Hay tres respuestas principales. La <b>conciliacionista</b> sostiene que descubrir que un par epistémico (alguien igual de informado e igual de capaz) cree lo contrario es una razón para acercarse a su posición. En la versión fuerte de Matheson (2015), su opinión pesa lo mismo que la propia. La <b>permisivista</b> (Schoenfield 2014) sostiene que a veces la misma evidencia admite más de una respuesta racional, y que saber que una creencia vino de una influencia irrelevante (dónde se creció, en qué escuela se estudió) no obliga siempre a abandonarla. La tercera es la del <b>desacuerdo profundo</b>: cuando lo que se discute son los principios mismos de la evidencia (qué cuenta como autoridad o como fuente), no hay un estándar común contra el cual conciliar.</p>
<p>La conciliación necesita dos correcciones. Primero, los evaluadores no son independientes si comparten escuela o maestro: diez patrólogos de una misma escuela son una voz, no diez. Es la misma lógica que la de la independencia de la evidencia. Segundo, el desacuerdo no tiene por qué llevar el número a 50 %. Lo más honesto es que <b>ensanche la incertidumbre</b> y deje ver cuánto se discute.</p>
<p>Cómo combinar varias distribuciones en una es un problema clásico (Genest y Zidek 1986). La <b>media aritmética</b> de las probabilidades es la más intuitiva, pero no se lleva bien con la actualización: combinar y después aprender no da lo mismo que aprender y después combinar. La <b>media geométrica</b> (o combinación logarítmica) sí, y por eso es la natural cuando lo que se combina son verosimilitudes que después se multiplican.</p>
<p class="app"><b>En esta app.</b> Cada evaluador carga su propia lectura de la evidencia (sus P(E | H)) junto con su escuela. Hay tres modos. Por defecto, tu lectura queda en el centro y el desacuerdo ensancha la banda del resultado. Con «peso igual», al modo de Matheson, el centro es la media geométrica de las voces, una por escuela. O se ignoran las demás lecturas. La pestaña «Lecturas» muestra el resultado de cada una y dónde discrepan más (disputationes, VII.6).</p>`,
  fuentes: ['matheson2015', 'schoenfield2014', 'genest1986', 'metodo'] },

{ id: 'tasa-base', titulo: 'La falacia de la tasa base',
  lema: 'Confundir P(E | H) con P(H | E): el error bayesiano más común.',
  cuerpo: `
<p>Un test detecta al 90 % de los enfermos y da falso positivo en el 9 % de los sanos. La enfermedad afecta al 1 % de la población. Alguien da positivo. La probabilidad de que esté enfermo no es 90 %, sino alrededor de <b>9 %</b>. La cuenta se ve mejor con personas: de cada 1000, hay 10 enfermos, y 9 dan positivo; hay 990 sanos, y 89 también dan positivo. De los 98 positivos, sólo 9 están enfermos.</p>
<p>El error tiene dos caras: ignorar el prior (la tasa base) y <b>confundir la inversa</b>, es decir, tomar «si estás enfermo, el test da positivo» por «si el test da positivo, estás enfermo». En los tribunales se la llama <i>falacia del fiscal</i>. Que la probabilidad de esta coincidencia, si el acusado fuera inocente, sea de una en un millón no significa que la probabilidad de que sea inocente sea de una en un millón. El caso de Sally Clark (Reino Unido, 1999) es el ejemplo de manual.</p>
<p>Tversky y Kahneman lo mostraron con el problema del taxi. Un testigo dice que el taxi del accidente era azul, y la mayoría de la gente le cree sin tener en cuenta que el 85 % de los taxis de la ciudad son verdes.</p>
<div data-ejemplo="taxi"></div>
<p class="app"><b>En esta app.</b> Las plantillas «Diagnóstico» y «El taxi del testigo» reproducen los dos casos con los números exactos.</p>`,
  fuentes: ['tversky1982', 'kahneman2011'] },

{ id: 'testimonio', titulo: 'El testimonio: Laplace, Condorcet y los testigos',
  lema: 'Lo que pesa un testimonio no depende sólo de lo confiable que sea el testigo, sino también de cómo se equivocaría.',
  cuerpo: `
<p>Un testimonio T de que ocurrió E es un dato como cualquier otro. Su fuerza es la razón entre P(T | E), que el testigo lo diga si pasó, y P(T | ¬E), que lo diga si no pasó. La confiabilidad del testigo entra en los dos términos, pero no alcanza, porque el segundo depende también de <i>cómo</i> se equivocaría.</p>
<p><b>Las urnas de Laplace</b> (1814) lo muestran bien. Un testigo que acierta 9 de cada 10 veces dice que de una urna con mil bolas numeradas salió la 79. Si se equivoca, la 79 es apenas una de las 999 que podría haber dicho en su lugar, así que el error casi nunca cae justo ahí. La probabilidad de que haya salido la 79 queda entonces en 0,9, la confiabilidad del testigo. Cambiemos la urna: ahora tiene 999 bolas negras y una blanca, y el mismo testigo dice «salió la blanca». Si se equivoca, sólo puede equivocarse diciendo «blanca». La cuenta da menos de 1 %:</p>
<div class="formula"><span class="frac"><span>0,9 · 0,001</span><span>0,9 · 0,001 + 0,1 · 0,999</span></span> ≈ 0,009</div>
<p>El mismo testigo y la misma frase tienen, en un caso y en otro, fuerzas muy distintas. Esa es la intuición de Hume sobre los milagros: un error es más probable que un hecho raro. Pero también está ahí la respuesta de Price (1767): un informe muy específico (la bola 79, el número exacto que ganó la lotería) puede vencer un prior bajísimo, porque es muy improbable que un error coincida justo con él.</p>
<div data-ejemplo="laplace"></div>
<p><b>Varios testigos.</b> El teorema del jurado de Condorcet (1785) dice que si cada miembro acierta con probabilidad mayor que ½ y <i>se equivocan de manera independiente</i>, la probabilidad de que la mayoría acierte tiende a 1 a medida que el grupo crece. La condición exigente es la independencia. Testigos que se copian, o que comparten la misma fuente o el mismo sesgo, no se suman. Olsson (2005) muestra que la concordancia sólo aumenta la probabilidad cuando los testigos, además de ser algo confiables, son independientes entre sí.</p>
<p class="app"><b>En esta app.</b> Cada testimonio se carga como un dato: cuán esperable es que se diga si el hecho ocurrió, y cuán esperable si no. La plantilla «El taxi del testigo» es el caso de Laplace en versión judicial. Si varios testimonios dependen de una misma fuente, se declara su dependencia (o su raíz, en el diagrama) y cuentan menos. Si lo dudoso es el informe mismo, se declara su certeza.</p>`,
  fuentes: ['laplace1814', 'price1767', 'hume1748', 'condorcet1785', 'olsson2005', 'earman2000'] },

{ id: 'evidencia-vieja', titulo: 'La evidencia vieja',
  lema: '¿Puede confirmar una teoría un dato que ya se conocía?',
  cuerpo: `
<p>Glymour (1980) planteó el problema así. Si <i>E</i> ya se sabe, su probabilidad es 1, y entonces P(H | E) = P(H): un dato conocido no confirmaría nada. Sin embargo, la órbita anómala de Mercurio, conocida desde hacía décadas, fue una de las mejores confirmaciones de la relatividad general.</p>
<p>Si las probabilidades son los grados de creencia que efectivamente tenemos, el problema no tiene una salida limpia. Si son <b>grados de apoyo</b>, desaparece, porque lo que se pregunta es cuánto apoya <i>E</i> a <i>H</i> dado el resto del conocimiento de fondo, sin contar a <i>E</i>. Climenhaga (2024) usa casos de este tipo como su argumento principal a favor de leer las probabilidades como apoyo.</p>
<p>Para la filosofía de la religión esto no es un tecnicismo, porque <b>toda</b> la evidencia de la teología natural es vieja. Que existe un universo, que es ordenado, que hay conciencia y que hay mal: todo eso se sabía antes de cualquier argumento.</p>`,
  fuentes: ['glymour1980', 'climenhaga2024'] },

{ id: 'imprecision', titulo: 'Probabilidades imprecisas e inescrutables',
  lema: 'Qué pasa cuando no podemos fijar un número, y lo que eso cuesta.',
  cuerpo: `
<p>Keynes ya sostenía que no toda probabilidad es un número. A veces sólo podemos decir que una es mayor que otra, y a veces ni eso. La versión actual de esta idea son los <b>grados de creencia imprecisos</b>: representar el estado de la evidencia con un intervalo en lugar de un punto.</p>
<p>El caso filosóficamente más delicado es el del <b>escepticismo teísta</b>. Van Inwagen y Bergmann responden al argumento bayesiano del mal de Draper diciendo que P(mal | teísmo) es <b>inescrutable</b>: no sabemos qué razones tendría Dios, así que no sabemos qué predice el teísmo.</p>
<p>Climenhaga (2025) muestra lo que cuesta esa respuesta. Si la verosimilitud de una parte grande de la evidencia es inescrutable, también lo es el posterior del teísmo dada la evidencia total. Y si es inescrutable, lo racional es el agnosticismo. El título del artículo lo resume: <i>si no podemos saber qué predice el teísmo, no podemos saber si Dios existe</i>. La inescrutabilidad no se puede invocar sólo donde conviene.</p>
<p class="app"><b>En esta app.</b> El nivel «Inescrutable» deja el punto central donde está y ensancha la banda de incertidumbre del resultado. Así se ve en tiempo real el costo que señala Climenhaga: con unos pocos datos inescrutables, la banda ya cubre casi todo.</p>
<p class="app">Entre el número exacto y lo inescrutable hay un término medio, el <b>rango propio</b>. Con el botón «Rango» del selector se marcan dos niveles («entre algo inesperado y esperable»). El cálculo usa el centro del intervalo, y la banda del resultado va de un extremo al otro. Es la forma honesta de decir «no sé el número, pero sé que anda por acá».</p>`,
  fuentes: ['keynes1921', 'climenhaga2025', 'draper1989'] },

{ id: 'creencia', titulo: 'Grado de creencia, creencia y fe',
  lema: 'Cuándo una probabilidad alta se convierte en creer, y qué tiene que ver eso con la fe.',
  cuerpo: `
<p>Según la <b>tesis lockeana</b>, creer <i>p</i> es tener en <i>p</i> un grado de creencia por encima de cierto umbral, digamos 0,9. El problema es la <b>paradoja de la lotería</b> de Kyburg: de cada uno de mil billetes creo que no va a ganar, y sin embargo sé que alguno gana. Los nombres de las escalas de esta app no resuelven la paradoja. Sólo nombran franjas de probabilidad y la actitud que suele acompañarlas.</p>
<p>Para actuar no basta con la probabilidad: también cuenta lo que está en juego. Una apuesta razonable con probabilidad 0,3 puede ser una imprudencia con probabilidad 0,9 si fallar sale carísimo. Por eso «qué es racional creer» y «qué es racional hacer» son preguntas distintas.</p>
<p>Swinburne (<i>Faith and Reason</i>) distingue varias concepciones de la fe: como creencia, como confianza y como compromiso práctico. Sostiene que la fe que actúa sobre el supuesto de que Dios existe no exige que esa proposición supere un umbral alto de probabilidad. Con cualquiera de esas concepciones, la pregunta probabilística sigue viniendo primero: cuánto apoya la evidencia lo que se cree.</p>`,
  fuentes: ['kyburg1961', 'swinburneFR'] },

{ id: 'ibe', titulo: 'Bayes y la inferencia a la mejor explicación',
  lema: '¿Compiten, o una es la forma de la otra?',
  cuerpo: `
<p>La <b>inferencia a la mejor explicación</b> (IBE, por su sigla en inglés; Lipton 2004) concluye la hipótesis que mejor explicaría los datos: la más simple, la de mayor alcance, la menos ad hoc. Muchos argumentos de filosofía de la religión se presentan de esta manera.</p>
<p>Climenhaga sostiene que la explicación no compite con Bayes, sino que <b>lo guía</b>. En «How Explanation Guides Confirmation» (2017) muestra cómo entran las consideraciones explicativas en la asignación de probabilidades. En «Inference to the Best Explanation Made Incoherent» (2017) argumenta que la IBE, tomada como una regla independiente (ordenar las hipótesis por su bondad explicativa y tratar ese orden como un orden de probabilidad), lleva a incoherencias. Y en 2020 aporta la pieza que faltaba: la estructura explicativa del mundo fija <i>cuáles</i> probabilidades son básicas.</p>
<p>El resultado es una síntesis. Las virtudes explicativas importan, pero entran por los priors y las verosimilitudes, y no como un premio que se suma después del cálculo.</p>`,
  fuentes: ['lipton2004', 'climenhaga2017a', 'climenhaga2017b', 'climenhaga2020'] },

{ id: 'sesgos', titulo: 'Sesgos, y para qué sirve el modo revelación',
  lema: 'El riesgo de cualquier herramienta bayesiana: retocar los datos hasta que dé lo que uno quería.',
  cuerpo: `
<p>El teorema de Bayes no tiene sesgos; quien carga los números, sí. El peligro típico es el <b>razonamiento hacia atrás</b>: mirar el resultado, que no guste, y retocar una verosimilitud acá y otra allá hasta que cierre. Cada retoque parece razonable por separado, pero la suma es un resultado elegido de antemano.</p>
<p>La ciencia conoce el remedio: el <b>ciego</b> y el <b>prerregistro</b>. Los criterios se fijan antes de ver los datos, y el análisis se hace sin saber qué grupo es cuál.</p>
<p class="app"><b>En esta app.</b> El modo revelación aplica las dos cosas. Mientras el caso está sellado, se ocultan el posterior, la trayectoria y la fuerza de cada dato, y se pesa un dato por vez, mirándolo a él y no al total. Antes de revelar, declarás una intuición. Y si después de revelar cambiás algo, el cambio queda registrado en una bitácora a la vista. Esto no elimina el sesgo en los números que cargás (para eso está la nota que justifica cada uno, que otro puede revisar), pero sí el más fácil de cometer.</p>
<p><b>Calibración personal.</b> Cada revelación deja un punto: tu intuición declarada frente a lo que dieron tus propios pesos. Con varios casos aparece una tendencia. Si los puntos caen debajo de la diagonal, tu intuición va más segura de lo que tus razones sostienen, el exceso de confianza que estudian Kahneman y Tversky. Si caen arriba, va más cauta. Eso no dice cuál de las dos acierta, pero sí dónde mirar: lo que la intuición sabía y no se cargó como dato, o lo que pesó en ella y no resistiría una nota.</p>
<p>La otra defensa es la <b>simetría</b>: una regla que no se aplica con la misma vara a todas las hipótesis no es una regla, es un argumento (disputationes, metodo.md).</p>`,
  fuentes: ['kahneman2011', 'metodo'] },

{ id: 'calibracion', titulo: 'La calibración: cuándo un 70 % acierta el 70 %',
  lema: 'Un juicio probabilístico se puede evaluar, aunque cada caso sea único.',
  cuerpo: `
<p>Alguien está <b>calibrado</b> si, de todas las cosas a las que les dio 70 %, ocurre más o menos el 70 %. Una predicción sola no se puede juzgar así (un 70 % que falla no estaba necesariamente mal), pero muchas sí. Dawid (1982) mostró que un bayesiano coherente espera estar calibrado respecto de sus propias predicciones. Si de hecho lo está es otra cuestión, que sólo responde la experiencia.</p>
<p>La medida clásica es la <b>puntuación de Brier</b> (1950): el promedio de (p − resultado)², donde el resultado vale 1 si el hecho ocurrió y 0 si no. Premia a la vez estar calibrado y discriminar. Decir 50 % a todo está perfectamente calibrado y no sirve para nada.</p>
<p>Los estudios coinciden en un sesgo, el <b>exceso de confianza</b>. Lichtenstein, Fischhoff y Phillips (1982) reunieron los resultados de dos décadas: cuando la gente se declara segura al 90 %, acierta bastante menos. Tetlock y Gardner (2015) mostraron que la calibración se puede entrenar. Registrando las predicciones y recibiendo retroalimentación, los mejores pronosticadores corrigen su escala.</p>
<p>En filosofía y en historia rara vez se llega a saber quién tenía razón, así que no hay calibración contra la verdad. Queda una más modesta, que sí está al alcance: comparar el juicio de conjunto (la intuición) con el que sale de pesar dato por dato. Si los dos divergen siempre en la misma dirección, alguno de los dos está sesgado.</p>
<p class="app"><b>En esta app.</b> Antes de cada revelación se declara una intuición. La Revelación muestra «Tu calibración», con un punto por caso (intuición contra cálculo) y la diagonal donde los dos coinciden. Debajo de la diagonal, la intuición fue más segura de lo que los pesos sostienen; arriba, más cauta. Sólo cuenta la primera revelación de cada caso, porque las siguientes ya se hacen sabiendo el resultado. Ver también <a href="#enciclopedia/sesgos">Sesgos, y para qué sirve el modo revelación</a>.</p>`,
  fuentes: ['dawid1982', 'brier1950', 'lichtenstein1982', 'tetlock2015'] }
  ]
},
{
  id: 'contextos', titulo: 'Contextos',
  entradas: [

{ id: 'cotidiano', titulo: 'En la vida cotidiana',
  lema: 'Bayes sin fórmulas: el médico, el juez, el pronóstico del tiempo.',
  cuerpo: `
<p>Todos actualizamos lo que creemos a partir de la evidencia, casi siempre sin números. El bayesianismo pone por escrito lo que el buen juicio ya hace, y corrige sus fallas típicas.</p>
<ul>
<li><b>Diagnóstico.</b> El médico parte de lo frecuente en su población (el prior), y cada síntoma sube o baja cada diagnóstico según qué tan esperable sea con él. «Si oís cascos, pensá en caballos, no en cebras» es una regla sobre priors.</li>
<li><b>Testimonio.</b> Cuánto creerle a alguien depende de qué tan probable sería que lo diga si fuera cierto y si fuera falso. Un testigo interesado no es por eso un mentiroso: simplemente su testimonio tiene un factor más bajo.</li>
<li><b>Tribunales.</b> El estándar «más allá de toda duda razonable» es un umbral para el posterior, y «más probable que no» es otro. La falacia del fiscal es una tasa base olvidada.</li>
<li><b>Opiniones sobre personas.</b> Una primera impresión es un prior. La honestidad bayesiana pide dejar que los hechos posteriores la muevan, en proporción a lo que cada uno discrimina.</li>
</ul>
<p>Del teorema salen dos máximas directas. <b>Lo improbable necesita evidencia extraordinaria</b>, porque un prior bajo pide un factor alto. Y <b>lo que una hipótesis explica tan bien como su rival no prueba nada</b>, porque su factor es 1.</p>`,
  fuentes: ['tversky1982', 'howson2006'] },

{ id: 'ciencia', titulo: 'En la ciencia: confirmación, Duhem y auxiliares',
  lema: 'Una teoría nunca predice sola, y eso tiene consecuencias.',
  cuerpo: `
<p>En la teoría bayesiana de la confirmación, <i>E</i> confirma <i>H</i> si P(H | E) > P(H). Para medir <i>cuánto</i> hay varias medidas (diferencia, razón, verosimilitud) que no son equivalentes; ver <a href="#enciclopedia/medidas">Medidas de confirmación</a>.</p>
<p><b>El problema de Duhem.</b> Una teoría sólo predice junto con supuestos auxiliares: los instrumentos, las condiciones del experimento, otras teorías de fondo. Si la predicción falla, ¿cae la teoría o cae un auxiliar? La respuesta bayesiana (Howson y Urbach) es explicitar los auxiliares y sumar sobre ellos. La culpa se reparte según los priors y las verosimilitudes.</p>
<p><b>Lo ad hoc.</b> Un auxiliar es ad hoc cuando se lo introdujo para salvar a la teoría de un dato adverso <i>y</i> ni la teoría ni el conocimiento de fondo daban razones para él con independencia de ese dato (Schindler 2018). Un auxiliar tardío que la teoría ya pedía no lo es. En términos bayesianos, su prior se fija con lo que se sabía <i>antes</i> del dato que absorbe; si lo único que lo motiva es ese dato, no sale gratis.</p>
<p class="app"><b>En esta app.</b> Ver <a href="#enciclopedia/auxiliares">Hipótesis auxiliares y lo ad hoc</a>.</p>`,
  fuentes: ['howson2006', 'climenhaga2013', 'schindler2018'] },

{ id: 'historia', titulo: 'En la historia: testimonio, silencio y fuentes',
  lema: 'El historiador pesa fuentes como el juez pesa testigos.',
  cuerpo: `
<p>Los criterios de la crítica histórica son, en el fondo, juicios de verosimilitud (para el testimonio en particular, ver <a href="#enciclopedia/testimonio">El testimonio</a>). El <i>criterio de vergüenza</i> dice que un dato incómodo para quien lo transmite es más esperable si es verdadero que si fue inventado. La <i>atestación múltiple</i> sólo vale si las fuentes son independientes (ver <a href="#enciclopedia/acumulativa">Evidencia acumulativa</a>).</p>
<p><b>El argumento del silencio</b> (McGrew 2014). Que una fuente calle sobre algo es evidencia, pero su fuerza es la razón entre P(silencio | no existía) y P(silencio | existía). El teorema garantiza la dirección del efecto; la magnitud depende de cuánto esperábamos que la fuente hablara. Hay tres controles: buscar las explicaciones rivales del silencio, compararlo con silencios análogos en los que sabemos que la cosa existía, y desconfiar de los supuestos encadenados, porque sus improbabilidades se multiplican.</p>
<p class="app"><b>En esta app.</b> Un argumento del silencio no entra como «no hay evidencia», sino como un dato con su factor, por defecto débil, y con las explicaciones rivales a la vista, en la descripción o en una nota (disputationes, VII.1).</p>`,
  fuentes: ['mcgrew2014', 'metodo'] },

{ id: 'filosofia', titulo: 'En filosofía: argumentos C-inductivos y casos acumulativos',
  lema: 'Swinburne: un argumento no tiene que probar para contar.',
  cuerpo: `
<p>Swinburne (2004) distingue tres clases de argumentos buenos:</p>
<ul>
<li><b>Deductivo válido</b>: las premisas implican la conclusión.</li>
<li><b>P-inductivo</b>: las premisas hacen <i>probable</i> la conclusión (más de ½).</li>
<li><b>C-inductivo</b>: las premisas <i>aumentan</i> la probabilidad de la conclusión, aunque no lleguen a volverla probable.</li>
</ul>
<p>Casi ningún argumento filosófico serio es P-inductivo por sí solo. Por eso la objeción «este argumento no prueba nada» suele errar el blanco: un argumento C-inductivo aporta aunque no pruebe. La pregunta correcta es si un conjunto de argumentos C-inductivos, tomados juntos, forma uno P-inductivo. Eso es un <b>caso acumulativo</b>, y es exactamente lo que calcula esta app.</p>
<p>La otra cara también es de Swinburne: un argumento C-inductivo en contra resta. Un caso acumulativo honesto tiene que cargar los datos en contra con el mismo cuidado que los datos a favor.</p>`,
  fuentes: ['swinburne2004'] },

{ id: 'metafisica', titulo: 'En metafísica: teorías globales',
  lema: 'Comparar visiones del mundo enteras con la misma balanza.',
  cuerpo: `
<p>Las teorías metafísicas globales (teísmo, naturalismo, axiarquismo, idealismo) son hipótesis sobre la explicación última de todo. Se las puede pesar como a cualquier otra hipótesis, con tres particularidades:</p>
<ul>
<li><b>No tienen nada que las explique desde antes</b>, así que su prior es intrínseco: depende de su contenido y no de otras teorías (Climenhaga 2020). De ahí la importancia de la simplicidad (Swinburne, Miller) o de contar cuántas alternativas viables hay (Poston).</li>
<li><b>Su evidencia es toda la evidencia</b>: que haya algo, que sea ordenado, que haya conciencia, valor y mal. Exigir la evidencia total impide quedarse sólo con los datos convenientes.</li>
<li><b>Su evidencia es vieja</b> (ver <a href="#enciclopedia/evidencia-vieja">La evidencia vieja</a>).</li>
</ul>
<p>Oppy (2006) propone otro camino: comparar las teorías por sus virtudes teóricas (simplicidad, alcance, ajuste con los datos) sin poner números. La diferencia con el enfoque bayesiano es menor de lo que parece. Son las mismas virtudes, sólo que sin la obligación de hacerlas consistentes entre sí.</p>
<p>Poston (2020) saca una consecuencia: si hay pocas teorías globales viables, cada una tiene un prior apreciable, y entonces <b>poca evidencia empírica puede mover mucho</b> el posterior.</p>`,
  fuentes: ['poston2020', 'miller2018', 'swinburne2004', 'oppy2006', 'climenhaga2020'] },

{ id: 'religion-teismo', titulo: 'En religión I: los argumentos teístas',
  lema: 'Cosmológico, diseño, ajuste fino, conciencia, moral, deseo: cada uno como un factor de Bayes.',
  cuerpo: `
<p>Leídos de forma bayesiana, los argumentos clásicos dejan de ser demostraciones que triunfan o fracasan. Pasan a ser datos, cada uno con su factor:</p>
<ul>
<li><b>Cosmológico.</b> Compara P(existe un universo contingente | teísmo) con lo mismo bajo el naturalismo. Swinburne sostiene que un agente con razones para crear lo vuelve más esperable que un hecho bruto.</li>
<li><b>Ajuste fino.</b> Es el caso más trabajado. Collins (2009) lo formula con una versión restringida del principio de verosimilitud: un universo que permite la vida es mucho más esperable si hay un diseñador que si hay un universo único sin él. En el mismo capítulo responde a las objeciones de Sober (ver <a href="#enciclopedia/sober">La crítica de Sober</a>). Swinburne (2005) agrega que el teísmo tiene un prior alto por su simplicidad y que, dada la forma de las leyes, sólo un ajuste fino permite cuerpos como los nuestros. Donahue responde a tres argumentos según los cuales el ajuste sería evidencia <i>en contra</i> del diseño.</li>
<li><b>Conciencia y moral.</b> Son datos que el naturalismo esperaría poco, si no se reducen a lo físico.</li>
<li><b>Deseo.</b> Simek (2022) pasa por Bayes el argumento de C. S. Lewis («si encuentro en mí un deseo que nada en este mundo puede satisfacer…») y muestra que así se puede esquivar la disputa sobre si esos deseos son naturales o artificiales.</li>
<li><b>Experiencia religiosa.</b> Swinburne propone un principio de credulidad: lo que parece ser, probablemente es, salvo que haya razones en contra. Pesa poco y puede ser derrotado.</li>
</ul>
<p class="app"><b>En esta app.</b> La plantilla «¿Existe Dios?» trae estos datos con las razones de cada lado en su descripción y todas las expectativas en «Indiferente»: el peso lo pone quien la usa.</p>`,
  fuentes: ['swinburne2004', 'swinburne2005', 'collins2009', 'donahue', 'simek2022'] },

{ id: 'religion-mal', titulo: 'En religión II: el mal, el ocultamiento y el escepticismo teísta',
  lema: 'Los argumentos en contra, pesados con la misma balanza.',
  cuerpo: `
<p><b>Del argumento lógico al evidencial.</b> El argumento lógico del mal (Dios y el mal son incompatibles) está casi abandonado. Rowe (1979) lo convierte en un argumento evidencial: hay males que no parecen servir a ningún bien. Draper (1989) le da forma bayesiana. El patrón de dolor y placer que observamos, dice, es más esperable bajo la <i>hipótesis de indiferencia</i> (la naturaleza no es obra de agentes benévolos ni malévolos) que bajo el teísmo.</p>
<p>La estructura, tal como la presenta Climenhaga (2025):</p>
<div class="formula">(1) <span class="nw">P(E | T&K)</span> &lt; <span class="nw">P(E | ¬T&K)</span> &nbsp;⇒&nbsp; (2) <span class="nw">P(T | E&K)</span> &lt; <span class="nw">P(T | K)</span></div>
<p>El paso a (2) es pura matemática, así que todo se juega en (1). Hay tres respuestas posibles. Una <b>teodicea</b> sube P(E | T) dando razones por las que Dios permitiría ese mal. Se puede <b>aceptar (1)</b> y sostener que otros datos lo compensan. O se puede declarar P(E | T) <b>inescrutable</b>, que es el escepticismo teísta. Climenhaga muestra que esta tercera opción sale cara: arrastra a la inescrutabilidad al posterior del teísmo y, con él, lleva al agnosticismo.</p>
<p><b>El ocultamiento</b> (Schellenberg 1993). Un Dios perfectamente amoroso haría accesible su existencia a todo el que la busca sin resistirse; sin embargo, hay buscadores sinceros que no la encuentran; luego el ocultamiento es evidencia en contra. En términos bayesianos, es otro dato con su factor.</p>`,
  fuentes: ['rowe1979', 'draper1989', 'climenhaga2025', 'schellenberg1993'] },

{ id: 'religion-milagros', titulo: 'En religión III: milagros y resurrección',
  lema: 'Hume, Earman, y por qué el prior de un milagro no es un número suelto.',
  cuerpo: `
<p><b>Hume</b> (1748) define el milagro como una violación de las leyes de la naturaleza. La experiencia uniforme que establece esas leyes, dice, es la prueba más fuerte posible, y ningún testimonio puede superarla, salvo que su falsedad fuera más milagrosa que el hecho mismo. Leído en clave bayesiana, es una tesis sobre el prior: tan bajo que ningún factor alcanza.</p>
<p><b>Earman</b> (2000), que es agnóstico, concluye que el argumento de Hume es un «fracaso abyecto» en sus propios términos. Bien formalizada, la máxima de Hume es una trivialidad bayesiana, y la tesis fuerte no se sigue de ella. Varios testimonios <i>independientes</i> pueden, en principio, superar cualquier prior que no sea cero.</p>
<p>Además, el prior de la resurrección <b>no es básico</b>, como señala el explicacionismo. Depende de si hay Dios y de si Dios tendría razones para levantar a Jesús:</p>
<div class="formula"><span class="nw">P(R | K)</span> = <span class="nw">P(T | K)</span> · <span class="nw">P(R | T&K)</span> + <span class="nw">P(¬T | K)</span> · <span class="nw">P(R | ¬T&K)</span></div>
<p>Por eso quien discute el prior de la resurrección está casi siempre discutiendo, en realidad, el teísmo.</p>
<p>Tres autores ponen números concretos a este caso: Swinburne (2003), McGrew y McGrew (2009) y Christopoulos (2025). Sus cuentas, para probarlas cambiando los valores, están en <a href="#enciclopedia/resurreccion-numeros">En religión IV: la resurrección, con números</a>.</p>
<p class="app"><b>En esta app.</b> La plantilla «La resurrección de Jesús» enfrenta cinco hipótesis con siete datos y deja el prior en tus manos.</p>`,
  fuentes: ['hume1748', 'earman2000', 'climenhaga2020'] },

{ id: 'resurreccion-numeros', titulo: 'En religión IV: la resurrección, con números',
  lema: 'Tres cuentas publicadas, con sus valores, para mover y ver qué pasa.',
  cuerpo: `
<p>Casi toda la discusión bayesiana sobre la resurrección se queda en lo cualitativo: tal dato es «muy esperable» con una hipótesis, tal otro «muy improbable» con la otra. Algunos autores se animaron a poner números. Ninguno pretende que sus cifras sean exactas; las usan para mostrar qué está en juego y cuánto habría que cambiar para que el resultado se dé vuelta. Acá están tres de esas cuentas, con los valores originales como punto de partida.</p>

<h2>Swinburne: de Dios a la encarnación</h2>
<p>En el apéndice de <i>The Resurrection of God Incarnate</i> (2003, pp. 204–215), Swinburne arma la cuenta en dos pisos. Primero, la teología natural: P(T | k) = ½, que haya Dios es tan probable como que no. Segundo, si hay Dios y los hombres pecan y sufren, es tan probable como no que se encarne: P(c | T&k) = ½. Así, antes de mirar a Jesús, P(c | k) = ½ · ½ = ¼.</p>
<p>Después viene la evidencia histórica, que llama <i>f</i>: un profeta cuya vida cumple lo que se esperaría de Dios encarnado, una vida coronada por algo que parece un supermilagro, y ningún otro profeta comparable. Si Dios se encarnó, Swinburne estima que encontrar algo así tiene probabilidad 1 en 10 (y aclara que él la pondría más alta). Si no se encarnó, 1 en 1000, porque sería muy raro que las dos clases de evidencia coincidieran en el mismo profeta sin que nadie lo planeara. Con eso:</p>
<div class="formula"><span class="nw">P(c | f&k)</span> = <span class="frac"><span>¼ · 1/10</span><span>¼ · 1/10 + ¾ · 1/1000</span></span> = <span class="frac"><span>100</span><span>103</span></span> ≈ 0,97</div>
<p>Lo más útil del apéndice es que dice qué tendría que creer un objetor para bajar el resultado de ½. Tendría que poner P(c | k) por debajo de 1 en 100, o P(f | c&k) por debajo de 3 en 1000, o subir P(f | ¬c&k) por encima de 1 en 30. El desacuerdo deja de ser una impresión general y pasa a ser un número que se puede discutir.</p>
<div data-ejemplo="swinburne"></div>

<h2>McGrew y McGrew: tres testimonios</h2>
<p>Timothy y Lydia McGrew (2009) no estiman el prior. Estiman los factores de Bayes de tres hechos: el testimonio de las mujeres sobre la tumba vacía y las apariciones (W), el de los discípulos (D) y la conversión de Pablo (P). Les asignan 10², 10³⁹ y 10³. Multiplicados dan 10⁴⁴, suficiente para vencer un prior de 10⁻⁴⁰. La cifra de D es enorme porque multiplica trece factores: estiman que el testimonio de cada discípulo es al menos mil veces más esperable si Jesús resucitó que si no, y hay trece discípulos (pp. 627–628). Ellos mismos señalan los dos puntos débiles: que los textos sean en general confiables, y la independencia entre los testigos, que en D, admiten, casi seguro falla (pp. 630–631).</p>
<div data-ejemplo="mcgrew"></div>

<h2>Christopoulos: el caso de los datos máximos</h2>
<p>Than Christopoulos (2025), en el blog de Inspiring Philosophy, hace la cuenta paso a paso y en forma de razones, en respuesta a un crítico. Su punto de partida es lo que llama el <b>modelo de reportaje histórico</b>: que los evangelios y Hechos fueron escritos como biografía histórica de buena fe, a partir de testigos. Lo trata como parte del conocimiento de fondo, no como conclusión. Dado ese modelo, la pregunta es qué hipótesis hace más esperable lo que los testigos dijeron.</p>
<p>Concede al escéptico un prior de 1 en un millón y actualiza con tres datos. La crucifixión bajo Pilato es igual de esperable con o sin resurrección, así que no mueve nada. Las apariciones a individuos y grupos, con varios sentidos a la vez, tienen 0,9 con la resurrección y 1 en 10.000 sin ella: factor 9000, y el posterior sube a 0,9 %. Las conversiones de Santiago y Pablo, de escépticos a creyentes, tienen 0,8 contra 1 en 1000: factor 800, y el posterior llega a 88 %.</p>
<p>Después discute el prior. Si no se toma partido entre teísmo y ateísmo, P(Dios) = 0,5. Si hay Dios, le da 0,1 a que se encarne y 0,9 a que, encarnado, resucite. El prior queda en 0,5 · 0,1 · 0,9 = 4,5 %. Esta cadena omite el término P(R | ¬T), pero como sin Dios la resurrección es casi imposible, el error es despreciable.</p>
<div data-ejemplo="maxdata"></div>
<p>El artículo responde además tres objeciones comunes, cada una en términos bayesianos.</p>
<ul>
<li><b>«La uniformidad de la naturaleza hace improbable el milagro.»</b> Las leyes describen lo que la naturaleza hace librada a sí misma, y un milagro, por definición, no es la naturaleza librada a sí misma. Un milagro sólo puede funcionar como señal si hay un orden regular de fondo, así que la regularidad no lo vuelve menos probable.</li>
<li><b>«Ningún testimonio alcanza.»</b> Si cada testimonio independiente es más esperable con el milagro que sin él, los factores se multiplican y las razones crecen sin techo: con suficientes testimonios, se supera cualquier prior que no sea cero. Es el mismo resultado de Earman.</li>
<li><b>«Los muertos no resucitan»</b>, en versión estadística: de todos los muertos, ninguno volvió, así que la frecuencia es cero. El autor responde con el <b>problema de la clase de referencia</b>. Si se afina la clase (humanos, judíos del siglo I, crucificados bajo Pilato, con seguidores que dicen haberlo visto vivo), se llega a un solo caso, y la frecuencia sólo puede dar 0 o 1. Además, la probabilidad que importa acá no es la estadística sino la inductiva: cuánto apoya el conocimiento de fondo a la hipótesis. Así lo plantea también Swinburne.</li>
</ul>

<h2>Qué mirar en las tres cuentas</h2>
<p>Las tres dan resultados altos, y las tres dependen de lo mismo. Primero, de las verosimilitudes bajo la alternativa (1 en 1000, 1 en 10.000), que son las cifras más difíciles de defender, porque hay que estimar cuán raro sería lo que dicen los textos si nadie hubiera resucitado. Segundo, de la independencia entre los datos: las apariciones y las conversiones de Pablo y Santiago comparten fuente, empezando por 1 Cor 15, y contarlas como independientes infla el resultado (ver <a href="#enciclopedia/acumulativa">Evidencia acumulativa</a>). Tercero, en Christopoulos, del modelo de reportaje histórico: quien lo rechaza va a poner verosimilitudes muy distintas, y la discusión pasa a ser sobre ese modelo. Ninguna de estas cuentas cierra la cuestión. Lo que hacen es mostrar dónde está el desacuerdo y cuánto pesa cada parte.</p>
<p class="app"><b>En esta app.</b> La plantilla «La resurrección de Jesús» permite rehacer cualquiera de estas cuentas con tus propios pesos, declarar la dependencia entre apariciones y conversiones, y ver en «Sensibilidad» qué prior haría falta para dar vuelta el resultado.</p>`,
  fuentes: ['swinburne2003', 'mcgrew2009', 'christopoulos2025', 'earman2000', 'hume1748'] },

{ id: 'tradiciones', titulo: 'Entre tradiciones cristianas',
  lema: 'Las reglas de disputationes para pesar a católicos, ortodoxos y protestantes con la misma vara.',
  cuerpo: `
<p>Cuando las hipótesis son tres tradiciones que comparten casi todo, la mayor parte de la evidencia tiene factor 1: el teísmo, la resurrección, la experiencia religiosa común. Lo que discrimina es poco, y está repartido en cuestiones que dependen unas de otras. Estas son las reglas del eje VII de disputationes, resumidas:</p>
<ol>
<li><b>Silencio</b> (VII.1). Entra como un factor declarado, por defecto débil, con las explicaciones rivales del silencio a la vista. Cada tradición usa el silencio contra las otras y lo excusa en casa.</li>
<li><b>Carga de la prueba</b> (VII.2, <a href="#enciclopedia/presuncion">ver</a>). La carga de persuasión <i>es</i> el prior. Los priors son simétricos y explícitos. La presunción que reclama cada tradición («la Iglesia antigua estaba acá», «lo que no está en la Escritura hay que probarlo») se activa como un ajuste declarado, y se mira cuánto cambia el resultado.</li>
<li><b>Independencia</b> (VII.3, <a href="#enciclopedia/primacia">ver</a>). Quien gana la regla de fe gana el canon, la infalibilidad y el desarrollo. Contar el eje I como cuatro datos es contar uno cuatro veces.</li>
<li><b>Auxiliares elásticos</b> (VII.4, <a href="#enciclopedia/auxiliares">ver</a>). El desarrollo doctrinal, la Iglesia invisible y la continuidad de la Tradición se cobran con el prior que cada teología les daba <i>antes</i> del dato que absorben. Y se les cobra igual a las tres.</li>
<li><b>Experiencia religiosa</b> (VII.5). Cuenta para lo que las tradiciones tienen en común, no para lo que las divide, salvo que se muestre una asimetría.</li>
<li><b>Desacuerdo entre expertos</b> (VII.6). Conciliacionismo moderado. Diez especialistas de una escuela son una voz, y el desacuerdo ensancha la incertidumbre en lugar de llevarla a 50 %. Ver <a href="#enciclopedia/desacuerdo">El desacuerdo entre evaluadores</a>.</li>
<li><b>Conversiones</b> (VII.7). No son evidencia. Las razones del converso sí lo son, en la cuestión que les corresponde.</li>
</ol>
<p><b>Lo que queda abierto.</b> Si el conocimiento de Dios es ascético antes que discursivo (VIII.4, la objeción apofática), este método mide algo, pero no lo que dice medir.</p>`,
  fuentes: ['metodo', 'mcgrew2014', 'walton2014', 'claveau2013', 'schindler2018', 'tucker2013', 'matheson2015'] },

{ id: 'sober', titulo: 'La crítica de Sober: verosimilitudes sin priors, y el diseño',
  lema: 'Si los priors no se pueden fijar, ¿alcanza con comparar verosimilitudes?',
  cuerpo: `
<p>El <b>verosimilitudismo</b> (<i>likelihoodism</i>) responde que sí. Su principio es la ley de la verosimilitud (Hacking 1965; Royall 1997): E favorece a H<sub>1</sub> sobre H<sub>2</sub> si y sólo si P(E | H<sub>1</sub>) > P(E | H<sub>2</sub>), y la razón entre las dos mide cuánto. No dice qué creer al final; dice hacia dónde empuja el dato. El ejemplo de Sober es el eclipse de 1919. Que los datos de Eddington eran más esperables con la relatividad general que con la mecánica de Newton se puede ver sin preguntar por el prior de ninguna de las dos (Sober 2019, §2.10). Sober (2008, 2019) lo defiende para los casos en que no hay priors justificables, que según él son muchos de los que importan.</p>
<p>Aplicada al <b>argumento del diseño</b> (Sober 2019), la crítica tiene dos partes.</p>
<p><b>Las verosimilitudes del diseño no están dadas.</b> Una hipótesis casi nunca le asigna probabilidad a un dato por sí sola: necesita un supuesto auxiliar. Es la tesis de Duhem, extendida a lo probabilístico (§4.2). El ejemplo es doméstico. El mozo avisa que alguien pidió avena, y te preguntás si fue Juana o José. Si no sabés qué suele desayunar cada uno, no podés decir a quién favorece el pedido. Inventar el supuesto («a Juana le encanta la avena») no sirve, porque con el supuesto contrario el dato favorecería al otro. El auxiliar tiene que justificarse <b>de manera independiente</b>, y eso pide dos cosas (§4.3). Su justificación no puede suponer verdadera a ninguna de las hipótesis en juego, y no puede depender del dato mismo, porque si no cualquier dato encajaría con cualquier hipótesis. En el diseño, el auxiliar son los fines del diseñador: sin evidencia independiente de qué querría Dios, P(E | diseño) queda sin valor. Es la misma exigencia de las <a href="#enciclopedia/auxiliares">hipótesis auxiliares</a> de esta enciclopedia.</p>
<p><b>El efecto de selección de la observación.</b> Sober lo explica con la red de Eddington. Si pescás con una red de agujeros grandes, que todos los peces midan más de 25 cm no favorece «todos los peces del lago son grandes» sobre «la mitad lo son», porque la red no deja ver otra cosa. Con el ajuste fino pasaría lo mismo: como estamos vivos para observar, sólo podríamos observar constantes compatibles con la vida, haya Dios o haya azar (§5.3). La objeción clásica es el pelotón de fusilamiento de Leslie (1989). Quien sobrevive a los tiradores tiene evidencia de que decidieron perdonarlo, aunque sólo vivo pudiera notarlo. Sober responde que los dos casos difieren. Estar vivo antes del disparo deja abierta la decisión del pelotón, mientras que estar vivo ya implica que las constantes son las adecuadas. El ajuste fino se parece a la red, no al pelotón (§5.4–5.6). Weisberg (2005) y Collins (2009) discuten esta respuesta. El mismo Sober concede que hay otra formulación (que las leyes permitan la vida sólo en un rango estrecho de valores) que no sufre el efecto de selección, aunque sí sigue teniendo el problema de los fines de Dios.</p>
<p>Del lado bayesiano, la lección se acepta a medias. El factor de Bayes es justamente la parte verosimilitudista del cálculo, y es útil mirarlo por separado. Pero sin priors no hay respuesta a la pregunta que interesa, que es qué hipótesis es más probable, y declararlos, aunque sea con una banda ancha, es mejor que callarlos.</p>
<p class="app"><b>En esta app.</b> La fuerza de cada dato es verosimilitudista: compara cuánto lo espera cada hipótesis, sin mirar los priors. «Sensibilidad» muestra el resultado con priors iguales al lado del tuyo, y el punto de quiebre dice cuánto tendría que cambiar el prior para dar vuelta el resultado. Los fines del diseñador, o cualquier supuesto que una hipótesis necesite para esperar un dato, se cargan como auxiliares con su propia probabilidad. La pregunta de Schindler («¿la teoría lo pedía antes del dato?») es la segunda exigencia de Sober.</p>`,
  fuentes: ['sober2019', 'sober2008', 'hacking1965', 'royall1997', 'leslie1989', 'weisberg2005', 'collins2009'] },

{ id: 'limites', titulo: 'Límites y objeciones',
  lema: 'Lo que el bayesianismo no hace, y dónde se discute que lo haga.',
  cuerpo: `
<ul>
<li><b>Precisión ilusoria.</b> Un 73,4 % calculado a partir de estimaciones gruesas no es más exacto que ellas. Por eso esta app trabaja con franjas y muestra bandas.</li>
<li><b>La hipótesis comodín.</b> El teorema exige que las hipótesis cubran todas las posibilidades. Si la verdadera no está en la lista, el cálculo reparte la probabilidad entre las falsas (Shimony). Cuando el espacio no está cerrado, conviene agregar una hipótesis «otra».</li>
<li><b>Omnisciencia lógica.</b> El cálculo supone que conocemos todas las consecuencias de lo que sabemos, y nadie las conoce.</li>
<li><b>Basura entra, basura sale.</b> El teorema transmite fielmente lo que se le da. Su valor está en obligar a dar cada insumo por separado, con su razón.</li>
<li><b>La objeción apofática.</b> Si lo que se pesa no se deja pesar, si Dios no es una hipótesis entre otras, el método se aplica a una imagen de la pregunta y no a la pregunta.</li>
</ul>
<p>Ninguna de estas objeciones favorece a una alternativa no bayesiana que haga mejor lo mismo. Casi todas se aplican igual a cualquier forma de razonar con evidencia incierta. Lo que el bayesianismo agrega es volverlas visibles.</p>`,
  fuentes: ['shimony1970', 'howson2006'] }
  ]
},
{
  id: 'herramienta', titulo: 'La herramienta',
  entradas: [

{ id: 'escalas', titulo: 'Las escalas',
  lema: 'Qué significa cada umbral, qué implica y qué número entra al cálculo.',
  cuerpo: '<div data-escalas></div>',
  fuentes: ['kent1964', 'jeffreys1939', 'kass1995', 'climenhaga2025', 'metodo'] },

{ id: 'uso', titulo: 'Cómo se usa',
  lema: 'De las hipótesis a la revelación, en seis pasos.',
  cuerpo: `
<ol>
<li><b>Las hipótesis.</b> Tienen que excluirse entre sí y, si se puede, cubrir todas las posibilidades. Si el espacio no está cerrado, agregá una «otra». Cada una lleva su color.</li>
<li><b>Los priors.</b> Antes de cualquier dato, ¿qué tan probable es cada una dado sólo el conocimiento de fondo? Se eligen en la escala de probabilidad o con un número. Si no suman 1, se reparten en proporción, porque lo que cuenta es la relación entre ellas.</li>
<li><b>Los datos.</b> Uno por vez. Para cada hipótesis, la pregunta es siempre la misma: <i>si esta fuera verdadera, ¿cuánto esperaría encontrar esto?</i></li>
<li><b>Las notas.</b> Cada dato lleva sus razones por escrito. «+ Nota» agrega un pensamiento fechado (por qué este peso, qué te hace dudar, qué leíste), con una referencia si hace falta. Lo valioso del ejercicio no es el número final, sino que cada número tenga su razón a la vista y se pueda revisar.</li>
<li><b>La independencia.</b> Si el dato comparte fuente, escuela o premisa con otro, declaralo.</li>
<li><b>La revelación.</b> En modo revelación, el resultado queda sellado hasta que lo pidas. Antes declarás una intuición, y lo que cambies después queda registrado.</li>
</ol>
<p>Los casos se guardan en este navegador. Para guardarlos en otro lado o compartirlos, exportalos como archivo.</p>`,
  fuentes: [] },

{ id: 'fuentes', titulo: 'Fuentes',
  lema: 'Toda la bibliografía citada en la enciclopedia.',
  cuerpo: '<div data-fuentes></div>',
  fuentes: [] }
  ]
}
];
