import { cp, writeFile } from 'node:fs/promises';

const dist = new URL('../dist/', import.meta.url);
await cp(new URL('../src/', import.meta.url), dist, { recursive: true });
await writeFile(new URL('.nojekyll', dist), '');
console.log('Готово: dist/index.html');
