"""Genera js/obras.js: el catálogo APA de disputationes por cuestión.

Lee ../disputationes/docs/obras.md (que a su vez escribe adquisicion/apa.py) y
deja un script clásico, cargado sólo cuando hace falta, para que «+ Fuente» en
un dato de la plantilla «tradiciones» ofrezca las obras de esa cuestión.
Correrlo cada vez que cambie obras.md:

    python3 herramientas/obras.py [ruta/a/obras.md]
"""
import json, re, sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
origen = Path(sys.argv[1]) if len(sys.argv) > 1 else RAIZ.parent / 'disputationes' / 'docs' / 'obras.md'
TRAD = {'cato.': 'cat', 'orto.': 'ort', 'prot.': 'pro'}

obras, cuestion = {}, None
for linea in origen.read_text(encoding='utf-8').splitlines():
    m = re.match(r'^### ([IVX]+\.\d+)\s*$', linea)
    if m:
        cuestion = m.group(1).lower().replace('.', '')  # II.1 → ii1, el id del dato
        continue
    if not cuestion or not linea.startswith('- '):
        continue
    t = linea[2:].strip()
    trad = None
    m = re.match(r'^`(\w+\.)`\s*', t)
    if m:
        trad = TRAD.get(m.group(1)); t = t[m.end():]
    url = None
    m = re.search(r'\s(https?://\S+)$', t)
    if m:
        url = m.group(1); t = t[:m.start()]
    t = t.replace('*', '').strip()
    o = {'cita': t}
    if url: o['url'] = url
    if trad: o['t'] = trad
    obras.setdefault(cuestion, []).append(o)

n = sum(len(v) for v in obras.values())
assert n > 100 and 'ii1' in obras, 'obras.md cambió de forma: %d obras' % n
salida = RAIZ / 'js' / 'obras.js'
salida.write_text(
    '/* Generado por herramientas/obras.py desde disputationes/docs/obras.md. No editar a mano. */\n'
    'var OBRAS = ' + json.dumps(obras, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf-8')
print('%d obras en %d cuestiones → %s (%d KB)' % (n, len(obras), salida.relative_to(RAIZ), salida.stat().st_size // 1024))
