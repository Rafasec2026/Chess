// Gera a versão do app para publicar como Artifact no claude.ai.
// Uso: node scripts/build-artifact.mjs <pasta_saida>
// Saída: <pasta>/index.html (conteúdo da página, CSS embutido) + <pasta>/dist/** (scripts, motor, dados)
// e imprime o mapa de arquivos (published path -> source) em <pasta>/files.json.
import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync, readdirSync, statSync, mkdirSync, rmSync } from 'node:fs';
import { join, relative } from 'node:path';

const out = process.argv[2];
if (!out) throw new Error('informe a pasta de saída');
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
const dist = join(out, 'dist');
execSync(`npx vite build --outDir ${JSON.stringify(dist)} --emptyOutDir`, { stdio: 'inherit', env: { ...process.env, VITE_TARGET: 'artifact' } });

const html = readFileSync(join(dist, 'index.html'), 'utf8');
const js = html.match(/<script type="module"[^>]*src="\.\/(assets\/[^"]+\.js)"/)[1];
const cssPath = html.match(/<link rel="stylesheet"[^>]*href="\.\/(assets\/[^"]+\.css)"/)[1];
const css = readFileSync(join(dist, cssPath), 'utf8');

const page = `<title>Escola de Xadrez</title>
<meta name="claude:viewport-fit-sides" content="cover">
<style>${css}</style>
<div id="root"></div>
<script type="module" src="${js}"></script>
`;
writeFileSync(join(out, 'index.html'), page);

const files = {};
const walk = (dir) => {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p);
    else {
      const rel = relative(dist, p);
      if (rel === 'index.html' || rel === cssPath || rel.endsWith('.png') || rel.endsWith('.svg')) continue;
      files[rel] = rel.endsWith('.wasm') ? { from: p, contentType: 'application/wasm' } : p;
    }
  }
};
walk(dist);
writeFileSync(join(out, 'files.json'), JSON.stringify(files, null, 2));
console.log(JSON.stringify(files, null, 2));
