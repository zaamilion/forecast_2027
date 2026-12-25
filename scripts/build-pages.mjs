import { readFile, mkdir, writeFile } from 'node:fs/promises';

const source = await readFile(new URL('../src/content/invitations.ts', import.meta.url), 'utf8');
const codes = [...source.matchAll(/token: '(\d+)'/g)].map((match) => match[1]);
const html = await readFile(new URL('../dist/index.html', import.meta.url), 'utf8');
for (const code of codes) {
  const directory = new URL(`../dist/${code}/`, import.meta.url);
  await mkdir(directory, { recursive: true });
  await writeFile(new URL('index.html', directory), html.replaceAll('./assets/', '../assets/'));
}
console.log(`Created ${codes.length} static invitation pages.`);
