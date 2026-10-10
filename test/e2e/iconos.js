// Genera los PNG de icons/ desde icons/icono.svg (correr al cambiar el ícono).
const { chromium } = require('playwright-core');
const fs = require('fs'), path = require('path');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.HOME + '/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome' });
  const dir = path.join(__dirname, '..', '..', 'icons');
  const svg = fs.readFileSync(path.join(dir, 'icono.svg'), 'utf8');
  // maskable: el dibujo dentro del 80 % central, que es lo que garantiza el recorte del sistema
  const mask = svg.replace('translate(96 96) scale(10)', 'translate(136 136) scale(7.5)');
  for (const [nombre, lado, src] of [['icono-192.png', 192, svg], ['icono-512.png', 512, svg], ['maskable-512.png', 512, mask], ['apple-180.png', 180, svg]]) {
    const p = await b.newPage({ viewport: { width: lado, height: lado } });
    await p.setContent('<style>html,body{margin:0}svg{display:block;width:100vw;height:100vh}</style>' + src);
    await p.screenshot({ path: path.join(dir, nombre) });
    await p.close();
  }
  await b.close();
})();
