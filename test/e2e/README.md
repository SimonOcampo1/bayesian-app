# Pruebas de navegador

Recorren la app en un Chromium sin ventana, en escritorio (1440 px) y celular
(390 px), y fallan si hay errores de página. Las capturas van a `capturas/`.

```bash
cd test/e2e && npm install                         # una vez: playwright-core
python3 -m http.server 8793 -d ../.. &             # la app, en el puerto que usan las pruebas
node flujo.js                                      # o cualquiera de las demás
```

El Chromium es el que trae Playwright en `~/.cache/ms-playwright/chromium-1243`
(`npx playwright install chromium` si falta; ajustar `executablePath`).

| Prueba | Qué cubre |
|---|---|
| `flujo.js` | taller → revelación completa → bitácora → enciclopedia, sin desborde en móvil |
| `movil.js` | celular: descripción, pestañas con flechas, lista paginada, paleta, detalle, revisión |
| `dlg.js` | diálogos propios: cancelar, Escape, clic fuera, aceptar; quitar el sello |
| `sincro.js` | copiar enlace del caso → otro navegador: notas y sello, reemplazo con versión, enlace inflado rechazado |
| `lecturas.js` | evaluadores: cargar su lectura en ficha y matriz, banda, peso igual por escuela, pestaña Lecturas, enlace, quitar |
| `anchos.js [ancho]` | pauta de anchos: ningún bloque con borde o fondo achicado con hueco al lado; la última de una grilla impar, centrada y del mismo ancho; nada se sale de su tarjeta. Recorre taller, revelación, enciclopedia y ventanas (por defecto 1440) |
| `auxiliar.js` | auxiliares: absorber un dato, cifra exacta, ad hoc, sensibilidad, matriz, informe, enlace, quitar y deshacer |
| `red.js` | raíz y subordinados: ficha, sin ciclos, diagrama, ventana por nodo, arrastre/rueda/encuadre, Enter, sellado |
| `formulas.js` | ninguna entrada de la enciclopedia se desborda a 340/390/1440 px; fórmulas con la estética de las citas |
| `norma.js` | priors que no suman 100 %: la app dice la cuenta (declarado, repartido en proporción), también con presunciones |
| `quees.js` | cada función del método enlaza su entrada de la enciclopedia («¿qué es?»); ningún enlace roto |
| `presuncion.js` | presunciones: activar, fuerza, efecto, sensibilidad, aviso, informe, quitar y deshacer, sellado, revelación |
| `incierta.js` | certeza del dato: efecto en resultado y fuerza, revisión, informe, enciclopedia, saneado |
| `guia.js` | recorrido: primera vez, seis pasos sin tapar lo señalado, Escape, no por enlace; fichas de nivel con el teclado |
| `ejemplos.js` | «Probalo» en la enciclopedia (urna, taxi, urnas de Laplace; Swinburne, McGrew y Christopoulos sobre la resurrección): valores contra la cuenta exacta, cambios en vivo, no guarda nada, sin desbordes; a 1440 y 340 |
| `entradas.js` | entradas del punto 17 (coherencia, medidas, testimonio, calibración, Sober) y la resurrección con números: sin scroll lateral, fórmulas dentro, fuentes; a 1440 y 340 |
| `rango.js` | rango propio: «Rango» y dos fichas, centro y banda, aviso, matriz, quitar y deshacer; a 1440 y 390 |
| `buscar.js` | búsqueda en la enciclopedia: resultados a la vista (en el celular abre el índice), sin acentos, título primero, cuenta en el resumen; a 1440 y 390 |
| `calib.js` | calibración: cada primera revelación deja un punto; resellar no lo duplica; a 1440 y 390 |
| `sens.js` | sensibilidad por dato (un escalón ±) y punto de quiebre; no toca el caso ni el historial; con el prior del quiebre, empate |
| `simetria.js` | pauta de diseño: a 340/390/430/1440, lo ancho llega a los dos bordes, botón en la misma fila, nada cortado, «?» en columna, «+ Nota» y fuerza iguales y con aire |
| `teclado.js` | ventanas con el teclado del celular (visualViewport simulado): siempre dentro del área visible, se abran donde se abran |
| `notas.js` | notas del dato: varias, fechadas, con referencia; editor en el lugar (Ctrl+Enter, Esc), borrador, editar, quitar y deshacer, informe, ventana, migración del formato viejo |
| `filtro.js` | filtros (cuentas, recorrido filtrado, el seleccionado se queda), reordenar con botones y Alt+↑, deshacer |
| `matriz.js` | vista matriz: carga por celda y por teclado, deshacer, sellado sin fuerza, celular sin desborde, paginada, cabecera fija |
| `offline.js` | manifest sin errores e instalable; sin red abre taller, enciclopedia y enlaces, con fuentes |
| `iconos.js` | no es prueba: genera los PNG de `icons/` desde `icono.svg` |
| `compartir.js` | íconos esenciales en la barra (compartir, reiniciar, borrar) y el resto en el menú; diálogo con fichas y vista previa, imagen PNG, informe PDF con barra, declaración y matriz; sellado, sólo el informe; a 1440 y 390 |
| `informe.js` | informe en Markdown y PDF (`capturas/informe.pdf`); sellado sin derivados |
| `historia.js` | deshacer/rehacer con botones y teclado, escritura de corrido en un paso, caso borrado recuperado, versiones |
| `reini.js` | reiniciar valores: plantilla con números y plantilla abierta |
| `enlace.js` | enlaces profundos: plantilla+dato, caso por URL, `volver` saneado |
| `editar.js`, `corto.js` | «Editar» en la revisión lleva al dato, también en casos cortos; barra en una línea |
| `idx.js`, `pag.js` | índice de la enciclopedia por sección; lista de datos paginada y flechas del teclado |
| `ley.js`, `junta.js`, `lenis.js` | leyenda alineada; barra mini pegada al encabezado y persistente; desplazamiento suave |
| `integ.js` | disputationes → Statera publicada → vuelta (sirve disputationes/web en el 8794) |

El motor tiene su propia prueba sin navegador: `node test/bayes.test.js`.
