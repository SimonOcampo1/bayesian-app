# Statera · hoja de ruta

Lo que sigue, de la auditoría del 09-10-2026. Orden recomendado: primero lo que
resuelve el uso diario (1-2), después lo que más rigor agrega (3-5).

## Antes de tocar nada

- Leer `PRODUCT.md` (registro producto, personalidad, anti-referencias) y el
  README (archivos, enlaces profundos, decisiones).
- Estática, sin build; scripts clásicos (no módulos) para que abra desde `file://`.
- Estética: carbón y crema, rúbrica `#B4553E`, Cormorant/EB Garamond para texto,
  Geist (peso 300) para cifras. Sin bordes laterales de color, sin vidrio, sin
  sombreado, sin rayas (—) en el texto. Controles nativos siempre vestidos.
- Diálogos con `pedir()`; nunca `confirm`/`alert`. Desplazamientos con
  `desplazar()` (pasa por Lenis). Lo derivado se oculta si el caso está sellado.
- Probar en 390 px y 1440 px (`test/e2e`), sin desborde horizontal.
- Publicar: `git push` y `npx vercel deploy --prod --yes` (no hay deploy automático).

## Producto

1. ~~Sincronizar entre dispositivos, liviano~~ (hecho: «Copiar enlace del caso»,
   `#taller?z=`). Falta el completo: almacenamiento con cuenta (servicio externo).
2. ~~Deshacer / rehacer (Ctrl+Z) e historial de versiones del caso~~ (hecho).
3. ~~Exportar informe (PDF imprimible / Markdown): hipótesis, pesos con nota, resultado~~ (hecho).
4. ~~Instalable en el celular y offline (manifest + service worker)~~ (hecho).
5. ~~Vista matriz (datos × hipótesis) para carga rápida~~ (hecho).
6. ~~Reordenar y filtrar datos (sin nota, no discrimina, dependientes)~~ (hecho).
7. ~~Fuentes por dato~~ (hecho y simplificado: las referencias van dentro de las notas fechadas de
   cada dato; el catálogo de disputationes se quitó por demasiado específico).
8. ~~Recorrido de bienvenida; navegar las fichas de nivel con el teclado~~ (hecho).
8b. ~~Compartir el resultado: imagen PNG con la barra y una declaración de quién gana, matriz de la
    evidencia opcional, e informe PDF con lo mismo y el detalle~~ (hecho, 2026-10-15). Barra de acciones:
    compartir, reiniciar y borrar a la vista; duplicar, enlace, versiones, Markdown y archivos en el menú.

## Método (de disputationes/docs/metodo.md)

9. ~~Evidencia incierta (actualización de Jeffrey): «qué tan seguro estoy del dato»~~ (hecho).
10. ~~Presunciones como ajuste declarado (VII.2): activar la presunción de cada
    tradición y ver el resultado con y sin ella~~ (hecho).
11. ~~Hipótesis auxiliares (VII.4): prior fijado antes del dato que absorben;
    mostrar cuánto depende el resultado de cada una~~ (hecho).
12. ~~Bloques de dependencia explícitos (VII.3) en lugar del exponente por dato~~ (hecho, antes
    que el 11): cadena condicional (un dato declara su raíz; sus pesos se leen
    «sabiendo ya la raíz») y diagrama de la red con ventana por nodo. Primacía como
    estructura, no como peso de importancia (ver la entrada «Primacía» de la enciclopedia).
13. ~~Varios evaluadores (VII.6): pesos de cada uno lado a lado, dispersión~~ (hecho).
14. ~~Sensibilidad por dato (qué dato, un escalón arriba o abajo, mueve más) y
    punto de quiebre («qué prior haría ganar a la segunda»)~~ (hecho, en la pestaña Sensibilidad).
15. ~~Calibración personal: intuición declarada contra resultado, a lo largo de los casos~~ (hecho: en la Revelación, un punto por caso).
16. ~~Rangos propios por dato, no sólo «Inescrutable»~~ (hecho: botón «Rango» en cada selector).

## Enciclopedia

17. ~~Entradas: actualización de Jeffrey, coherencia (Dutch book), medidas de
    confirmación, testimonio (Laplace, Condorcet), calibración, crítica de Sober~~ (hecho;
    enlazadas desde Influencia, Sensibilidad y la calibración).
18. ~~Ejemplos interactivos dentro de las entradas (urna, taxi)~~ (hecho: «Probalo» en
    «El teorema de Bayes», «La falacia de la tasa base» y, con las urnas de Laplace, «El testimonio»). Y en «En religión IV:
    la resurrección, con números» (2026-10-15), las cuentas de Swinburne 2003 (apéndice, cotejado),
    McGrew y McGrew 2009 y Christopoulos 2025 (blog de Inspiring Philosophy), para mover.
19. Volcar la bibliografía sugerida cuando esté en la biblioteca. Hecho con lo que hay
    (2026-10-10): Blackwell Companion (McGrew y McGrew 2009, pp. 593–662, factores W, D y P
    cotejados; Collins 2009, pp. 202–281) y Sober, *The Design Argument* (2019), con el que se
    rehízo la entrada sobre Sober. Falta, porque no está en la biblioteca: Titelbaum,
    Howson y Urbach, Bovens y Hartmann, Climenhaga 2017 ×2, Draper 1989,
    Swinburne (ed.) 2002, Sober 2008; y una fuente para las urnas de Laplace (Essai, 1814).

## Integración con disputationes

20. Mostrar en cada cuestión el peso actual (requiere mismo dominio, p. ej.
    Statera en `/statera` del sitio, o un servicio compartido).
21. Notas precargadas desde `defensas.md` cuando esté escrito.
22. Mantener sincronizadas las dependencias: `disputationes/web/paginas.py`
    (`DEPENDE`) y la plantilla `tradiciones` de `js/casos.js` (`dep` y ahora `RAIZ`).
