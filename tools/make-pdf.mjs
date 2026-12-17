// Genera docs/cubo-bendato.pdf dal contenuto del sito: node tools/make-pdf.mjs
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const server = createServer(async (req, res) => {
  const path = normalize(join(root, decodeURIComponent(req.url.split('?')[0])));
  if (!path.startsWith(root)) { res.writeHead(403); return res.end(); }
  try { res.writeHead(200, { 'content-type': TYPES[extname(path)] ?? 'application/octet-stream' }); res.end(await readFile(path)); }
  catch { res.writeHead(404); res.end(); }
}).listen(0);
const { port } = server.address();
const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch();
const page = await browser.newPage();
page.on('pageerror', (e) => { console.error(e); process.exitCode = 1; });
for (const [src, out] of [['tools/pdf.html', 'docs/cubo-bendato.pdf'], ['tools/stampa.html', 'docs/cubo-da-ritagliare.pdf']]) {
  await page.goto(`http://localhost:${port}/${src}`);
  await page.waitForSelector('body[data-ready="1"]');
  await page.pdf({ path: join(root, out), format: 'A4', printBackground: true, displayHeaderFooter: true,
    headerTemplate: '<span></span>', footerTemplate: '<div style="font-size:8px;width:100%;text-align:center;color:#777">Cubo Bendato · pagina <span class="pageNumber"></span> di <span class="totalPages"></span></div>',
    margin: { top: '14mm', bottom: '16mm', left: '14mm', right: '14mm' } });
  console.log('scritto', out);
}
await browser.close();
server.close();
