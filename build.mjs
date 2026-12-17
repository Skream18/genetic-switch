// Bundles /src into ONE self-contained file: dist/index.html (works offline, by double-click).
import * as esbuild from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync, watch } from 'node:fs';
import { createServer } from 'node:http';

const fontFile = 'node_modules/@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2';

async function build() {
  const js = await esbuild.build({
    entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife',
    target: 'chrome109', write: false, legalComments: 'none',
  });
  const font = readFileSync(fontFile).toString('base64');
  const css = readFileSync('src/ui/styles.css', 'utf8').replace('__FONT__', `data:font/woff2;base64,${font}`);
  const code = js.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
  const html = readFileSync('src/index.html', 'utf8')
    .replace('/*__CSS__*/', () => css)
    .replace('/*__JS__*/', () => code);
  mkdirSync('dist', { recursive: true });
  writeFileSync('dist/index.html', html);
  console.log(`dist/index.html  ${(html.length / 1024).toFixed(0)} kB`);
}

await build();

if (process.argv.includes('--serve')) {
  let t;
  watch('src', { recursive: true }, () => { clearTimeout(t); t = setTimeout(() => build().catch(e => console.error(e.message)), 150); });
  const port = process.env.PORT || 5178;
  createServer((_, res) => {
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
    res.end(readFileSync('dist/index.html'));
  }).listen(port, () => console.log(`http://localhost:${port}`));
}
