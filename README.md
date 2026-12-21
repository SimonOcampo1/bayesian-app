<p align="center">
  <img src="docs/banner.png" alt="Statera, balanza bayesiana" width="100%">
</p>

<p align="center">
  <img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black">
  <img alt="HTML" src="https://img.shields.io/badge/HTML-E34F26?style=flat-square&logo=html5&logoColor=white">
  <img alt="CSS" src="https://img.shields.io/badge/CSS-1572B6?style=flat-square&logo=css3&logoColor=white">
  <img alt="PWA" src="https://img.shields.io/badge/PWA-5A0FC8?style=flat-square&logo=pwa&logoColor=white">
  <img alt="Playwright" src="https://img.shields.io/badge/Playwright-2EAD33?style=flat-square&logo=playwright&logoColor=white">
</p>

<p align="center">
  <a href="https://bayesian-app.vercel.app"><b>Abrir Statera</b></a> &nbsp;•&nbsp;
  <a href="#características">Características</a> &nbsp;•&nbsp;
  <a href="#stack">Stack</a> &nbsp;•&nbsp;
  <a href="#estructura">Estructura</a> &nbsp;•&nbsp;
  <a href="#puesta-en-marcha">Puesta en marcha</a>
</p>

Statera pesa hipótesis rivales con el teorema de Bayes y obliga a justificar por
escrito cada número que entra a la cuenta. Está pensada para desacuerdos serios,
como teísmo contra naturalismo, la resurrección o las tres tradiciones
cristianas, donde lo que importa no es el porcentaje final sino que cada prior y
cada verosimilitud tengan su razón a la vista.

## Características

- **Escalas con nombre en vez de decimales.** Cada peso se elige de una escala
  calibrada (Kent 1964 y el lenguaje del IPCC, en franjas disjuntas): "Muy
  improbable" entra como 0,10. Solo "Inescrutable" y los rangos declarados abren
  banda de incertidumbre. La franja de un nivel común es redondeo, y sumada sobre
  decenas de datos cubriría siempre de 0 a 100 %.
- **Motor en logaritmos.** `P(H|E) ∝ P(H) · Π P(E|H)^d`, con un exponente de
  dependencia por dato (1, ½, ⅕). Con cien datos el resultado no se va a cero.
  Un dato puede declararse "sabiendo ya" otro y se pesa por regla de la cadena.
  La certeza de un dato entra como evidencia virtual de Jeffrey en la forma de
  Field, que conmuta con el resto.
- **Modo revelación.** El resultado queda sellado hasta el final. Antes de
  revelarlo se anota la intuición, y después queda la bitácora de lo que se tocó.
  La calibración personal compara intuición y cálculo, caso por caso.
- **Sensibilidad.** Muestra el resultado con priors iguales, el punto de quiebre
  y qué peso, movido un escalón, cambia más el resultado. También la trayectoria
  dato a dato y los datos más influyentes.
- **Tres vistas de la evidencia.** Ficha (un dato por vez), matriz (datos por
  hipótesis, para cargar rápido con el teclado) y diagrama de la red de raíces y
  subordinados.
- **Sin cuenta ni servidor.** Los casos viven en `localStorage`. Un caso entero,
  con notas y bitácora, viaja comprimido con deflate dentro de un enlace
  (`#taller?z=`). Se instala como app y funciona sin red.

## Stack

| Capa | Tecnología | Por qué |
|---|---|---|
| Interfaz | HTML, CSS y JavaScript sin framework | abre desde `file://`, sin build ni dependencias |
| Motor | `js/bayes.js`, funciones puras | se prueba con `node` sin navegador |
| Offline | Service worker propio | red primero para ver cada deploy al instante, caché sin conexión |
| Tipografía | Cormorant y EB Garamond, Geist 300 para cifras | la misma familia visual que el resto del proyecto |
| Pruebas | `node:assert` y Playwright sobre Chromium sin ventana | motor por un lado, interfaz por el otro |
| Deploy | Vercel, estático | |

## Estructura

```
index.html              una sola página: Taller, Revelación, Enciclopedia
js/
  escalas.js            los niveles de cada escala: valor puntual y franja
  bayes.js              el motor: log-space, bandas, trayectoria, impacto
  casos.js              plantillas: tasa base, taxi, urna, teísmo, resurrección, tradiciones
  enciclopedia.js       método, contextos y bibliografía
  app.js                interfaz
css/app.css             carbón y crema, rojo rúbrica
sw.js                   offline
test/
  bayes.test.js         el motor
  e2e/                  40 recorridos de navegador
docs/manual.md          el manual completo: teclado, notas, informe, enlaces profundos, decisiones
```

## Puesta en marcha

```bash
git clone https://github.com/SimonOcampo1/bayesian-app.git
cd bayesian-app
python3 -m http.server -d .      # o abrir index.html directo
node test/bayes.test.js          # el motor
```

Desde `file://` todo funciona salvo el service worker, que necesita un servidor
para registrarse. Las pruebas de navegador están en `test/e2e/`
(`npm install` ahí adentro).

## Decisiones

Las plantillas abiertas vienen con priors simétricos y pesos en "Indiferente":
una plantilla ya cargada elegiría la conclusión por el usuario. Por la misma
razón, la importancia de un dato nunca entra como peso extra, porque contaría
dos veces el mismo factor. Las demás decisiones del modelo están en
[`docs/manual.md`](docs/manual.md#decisiones).
