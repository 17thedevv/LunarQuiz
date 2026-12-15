import { writeFile, mkdir } from 'node:fs/promises';
const packages = ['typescript','pnpm','react','vite','tailwindcss','motion','wrangler','hono','drizzle-orm','zod','vitest','@playwright/test','@cloudflare/workers-types'];
const results = await Promise.all(packages.map(async name => {
  const url = `https://registry.npmjs.org/${encodeURIComponent(name)}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${name}: ${response.status}`);
  const data = await response.json();
  const version = data['dist-tags'].latest;
  const item = data.versions[version];
  return {name, version, license:item.license, engines:item.engines ?? {}, repository:item.repository, published:data.time[version], source:url};
}));
await mkdir('docs/evidence/phase-0', {recursive:true});
await writeFile('docs/evidence/phase-0/stack-registry.json', JSON.stringify({accessDate:'2026-12-15',packages:results},null,2)+'\n');
console.log(JSON.stringify(results.map(({name,version,license,engines})=>({name,version,license,engines})),null,2));
