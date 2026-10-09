# Statera — balanza bayesiana

Instrumento de disputationes (`../disputationes`, CONTEXT.md «La app bayesiana»):
pesar hipótesis a la luz de la evidencia con el teorema de Bayes, con cada número
justificado por escrito al lado.

Estático, sin build ni dependencias. Abrir `index.html` (funciona desde `file://`)
o servir la carpeta: `python3 -m http.server -d .`

## Vistas

- **Taller** — hipótesis con prior, datos con P(E | H) por hipótesis, nota que
  justifica cada peso, independencia declarada. Resultado: distribución, banda de
  incertidumbre, trayectoria dato a dato, sensibilidad a priors iguales, datos más
  influyentes.
- **Revelación** — un dato por vez, resultado sellado; intuición declarada antes de
  revelar; bitácora de lo que se cambia después.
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

Los casos viven en `localStorage` (`statera.v1`); exportar/importar como JSON.

## Enlaces profundos

Statera es independiente; otro sitio puede abrirla en un punto preciso. Se
procesan una vez y la dirección vuelve a `#taller`.

| Parámetro | Efecto |
|---|---|
| `#taller?plantilla=<id>` | retoma el último caso salido de esa plantilla, o lo crea |
| `&dato=<id>` | abre ese dato y desplaza hasta él |
| `#taller?caso=<base64url>` | importa un caso (JSON, mismo formato que «Exportar»), saneado |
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
  teorema. Lo exacto sería una red bayesiana explícita (VII.3, Climenhaga 2020).
- Sólo «Inescrutable» abre banda: la franja de un nivel común es redondeo, y
  compuesta sobre decenas de datos cubriría siempre 0–100 %.
