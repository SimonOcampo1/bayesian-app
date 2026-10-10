# Statera — balanza bayesiana

Instrumento de disputationes (`../disputationes`, CONTEXT.md «La app bayesiana»):
pesar hipótesis a la luz de la evidencia con el teorema de Bayes, con cada número
justificado por escrito al lado.

Estático, sin build ni dependencias. Abrir `index.html` (funciona desde `file://`)
o servir la carpeta: `python3 -m http.server -d .`

## Vistas

- **Taller** — hipótesis con prior, datos con P(E | H) por hipótesis, nota que
  justifica cada peso, independencia declarada. La evidencia se ve en ficha (un
  dato por vez) o en matriz (datos × hipótesis, una celda por peso, para cargar
  rápido) o en diagrama (la red: hipótesis, raíces y subordinados; arrastrar,
  acercar, tocar un nodo abre su ventana); la elección se recuerda en `statera.vistaEv`). Filtros: todos, sin nota,
  no discrimina (todas las hipótesis en el mismo nivel), dependientes; el dato
  seleccionado queda a la vista hasta pasar a otro. Reordenar con ↑ ↓ en la ficha
  o Alt+↑/↓: el orden es el de la trayectoria. Resultado: distribución, banda de
  incertidumbre, trayectoria dato a dato, sensibilidad (priors iguales, punto de quiebre, qué peso movido un escalón cambia más), datos más
  influyentes.
- **Revelación** — un dato por vez, resultado sellado; intuición declarada antes de
  revelar; bitácora de lo que se cambia después; calibración personal (intuición
  contra cálculo, un punto por caso revelado).
- **Enciclopedia** — fundamentos, contextos (cotidiano, ciencia, historia,
  metafísica, religión, tradiciones cristianas), escalas, fuentes.

## Archivos

| | |
|---|---|
| `js/escalas.js` | los umbrales: probabilidad, expectativa, fuerza, independencia |
| `js/bayes.js` | el motor, puro (log-space, bandas, trayectoria, impacto) |
| `js/casos.js` | plantillas: tasa base, taxi, urna, teísmo, resurrección, tres tradiciones |
| `js/enciclopedia.js` | contenido y bibliografía |
| `js/app.js` | interfaz |
| `test/bayes.test.js` | `node test/bayes.test.js` |
| `sw.js`, `manifest.webmanifest` | instalable y sin red (ver abajo) |
| `icons/` | `icono.svg` y sus PNG; regenerarlos con `node test/e2e/iconos.js` |

Los casos viven en `localStorage` (`statera.v1`); exportar/importar como JSON.

## Instalable y sin red

`manifest.webmanifest` + `sw.js`: se instala desde el navegador del celular
(«Agregar a la pantalla de inicio» / «Instalar app»). El service worker pide lo
propio primero a la red, así cada deploy se ve al instante, y cae a la caché sin
conexión; fuentes y Lenis salen de la caché primero. No hay versión que subir a
mano al publicar. Desde `file://` no se registra y todo sigue igual.

## Recorrido y teclado

- **Recorrido de bienvenida**: seis pasos sobre la interfaz real (caso, resultado,
  pestañas, dato, sello, enciclopedia). Sale solo la primera vez, salvo que se
  llegue por un enlace profundo; se reabre desde «Recorrido» en el pie. Escape lo
  cierra; `statera.recorrido` recuerda que ya se vio.
- **Teclado**: cada fila de fichas de nivel es un grupo de radios (un solo
  tabulador por fila; ← → ↑ ↓, Inicio y Fin eligen el nivel). Fuera de los campos,
  ← → recorren los datos, Alt+↑/↓ los reordena y Ctrl+Z deshace. En la matriz, la
  inicial elige el nivel y un dígito abre el número.

## Notas por dato

Cada dato tiene «qué es» (su descripción; en las plantillas, el texto que traen)
y las notas de quien pesa. En la ficha se ven compactas (fecha y dos renglones);
tocarlas abre la ventana con la nota entera y scroll interno. «+ Nota» y
«Editar» abren la misma ventana con un editor: negrita, cursiva, subrayado,
viñetas y lista numerada (edición nativa del navegador), referencia opcional
(cita y enlace, sólo http/https), Ctrl+Enter guarda; cerrar sin guardar deja el
borrador («Seguir la nota»). El HTML se sanea al guardar, al mostrar y al
importar: sólo b, i, u, listas y párrafos, sin un atributo. Se guarda además en
texto plano para el informe. Se quitan y se deshacen. Los casos guardados con el formato
anterior (una «nota» única y «fuentes») se migran solos al cargar: el texto de la
plantilla pasa a la descripción; lo propio y cada fuente, a notas.

## Informe

Menú ⋯ → «Informe: imprimir o PDF» (hoja clara propia, sólo en `@media print`;
«Guardar como PDF» desde el diálogo del navegador) o «Informe en Markdown».
Trae resultado y razón entre las dos primeras, hipótesis con prior, y cada dato
con sus pesos, independencia, fuerza y nota; bitácora si el caso fue revelado.
Sellado, no trae nada derivado (ni resultado ni fuerzas).

## Historia y sincronización

- **Deshacer / rehacer**: botones de la barra, Ctrl+Z y Ctrl+Mayús+Z (o Ctrl+Y)
  fuera de los campos de texto; dentro de un campo deshace el navegador. Vive en
  memoria (la pestaña): cada paso es la lista de casos entera, y lo que se escribe
  de corrido en un campo cuenta como un paso. Recupera también un caso borrado.
- **Versiones anteriores** (menú ⋯): una por caso cada diez minutos de trabajo y
  antes de cada reemplazo, hasta 20, en `statera.versiones` (aparte, no viajan al
  exportar). Restaurar guarda antes la versión actual y se puede deshacer.
- **Copiar enlace del caso** (menú ⋯): el caso entero, con notas, sello y bitácora,
  comprimido en `#taller?z=`. Abierto en otro dispositivo, si el caso ya está (mismo
  id) se ofrece reemplazarlo y lo de allá queda como versión. Sin cuenta ni servidor.

## Enlaces profundos

Statera es independiente; otro sitio puede abrirla en un punto preciso. Se
procesan una vez y la dirección vuelve a `#taller`.

| Parámetro | Efecto |
|---|---|
| `#taller?plantilla=<id>` | retoma el último caso salido de esa plantilla, o lo crea |
| `&dato=<id>` | abre ese dato y desplaza hasta él |
| `#taller?caso=<base64url>` | importa un caso (JSON, mismo formato que «Exportar»), saneado |
| `#taller?z=<base64url>` | lo mismo, comprimido con deflate (`raw`); tope 2 MB descomprimido |
| `&volver=<url>&origen=<nombre>` | enlace «← Volver a …» (sólo http/https) |

Plantillas: `diagnostico`, `taxi`, `urna`, `teismo`, `resurreccion`,
`tradiciones`. En `tradiciones`, el id de cada dato es el número de la cuestión
de disputationes en minúscula y sin punto (`II.1` → `ii1`).

disputationes la usa así desde el capítulo *Ad pondus* de cada cuestión
(`web/paginas.py`, `ad_pondus`).

## Decisiones

- Las plantillas abiertas vienen en «Indiferente» y con priors simétricos: una
  plantilla pesada elegiría el resultado (metodo.md VII.2).
- La independencia es un exponente sobre el factor (1, ½, ⅕): heurística, no
  teorema. Cuando la dependencia tiene dirección, lo exacto es declararla: un dato
  con raíz se pesa «sabiendo ya la raíz» (regla de la cadena) y pierde el
  exponente. La primacía entra como estructura, nunca como peso de importancia:
  eso contaría dos veces el factor y dejaría elegir la conclusión por decreto.
- Las presunciones (VII.2) multiplican las razones del prior (×2, ×4, ×10) sólo si
  se activan; en `tradiciones` vienen escritas y apagadas, iguales para las tres.
  La sensibilidad muestra el resultado sin ellas y con cada una sola.
- Las auxiliares (VII.4) entran por probabilidad total: un dato que la auxiliar A
  de H absorbe se pesa con A y sin A, y P(E|H) = P(A|H)·P(E|H,A) + (1−P(A|H))·P(E|H,¬A).
  P(A|H) se fija por lo que la teoría decía antes del dato; marcada ad hoc, avisa.
- Varios evaluadores (VII.6): cada lectura carga sus P(E|H). Por defecto la propia
  queda al centro y el desacuerdo ensancha la banda (no lleva a 50 %); «peso igual»
  (Matheson) toma la media geométrica de las voces, una por escuela (VII.3); «sólo
  tu lectura» las ignora. Donde una lectura no cargó un peso, cuenta la propia.
- La certeza del dato es Jeffrey en la forma de Field (1978), la «evidencia
  virtual» de Pearl: L′ = c·P(E|H) + (1−c)·(1−P(E|H)). Entra al producto como un
  factor más y por eso conmuta; la regla original (fijar P(E) a posteriori) no.
  Nunca c < ½: tener razones contra el hecho es otro dato.
- Sólo «Inescrutable» y los rangos propios abren banda: la franja de un nivel
  común es redondeo, y compuesta sobre decenas de datos cubriría siempre 0–100 %.
  Un rango propio (`{n, hasta}`) entra por su punto medio; la banda va de un
  extremo al otro.
