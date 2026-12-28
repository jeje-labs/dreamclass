import { readFile, writeFile } from 'node:fs/promises';
import { modules } from './modules.mjs';
const template = await readFile('src/viewer.html', 'utf8');
const model = await readFile('models/pair-live.glb', 'base64');
const license = await readFile('node_modules/three/LICENSE', 'utf8');
const code = await readFile('src/controls.mjs', 'utf8');
const page = template
  .replace('__MODULES__', JSON.stringify({ imports: modules }))
  .replace('__CONTROLS__', () => code)
  .replace('__MODEL__', model)
  .replace('__LICENSE__', license);
await writeFile('3D.html', page);
