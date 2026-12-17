import tailwind from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';

const manifest = JSON.parse(readFileSync(new URL('../../assets/manifest.json', import.meta.url), 'utf8'));
const source = readFileSync(new URL('./src/art.ts', import.meta.url), 'utf8');
const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const css = readFileSync(new URL('./src/style.css', import.meta.url), 'utf8');
const selected = new Set(manifest.assets.filter(asset => asset.edition === 'phase-0.6').map(asset => asset.path));
for (const [, path] of (source + html + css).matchAll(/\.\.\/(assets\/[^'")?]+)/g)) {
  if (!path.startsWith('assets/source/fonts/') && !selected.has(path)) {
    throw new Error('App asset is missing from the Phase 0.6 manifest: ' + path);
  }
}

export default defineConfig({
  plugins: [tailwind()],
  build: { manifest: true, assetsInlineLimit: 0 },
});
