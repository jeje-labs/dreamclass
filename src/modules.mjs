import { readFile } from 'node:fs/promises';

const threePath = 'node_modules/three/';
async function moduleURL(path) {
  const source = await readFile(threePath + path, 'utf8');
  const code = source.replace("'../utils/BufferGeometryUtils.js'", "'geometry-utils'");
  return 'data:text/javascript;base64,' + Buffer.from(code).toString('base64');
}

export const modules = {
  three: await moduleURL('build/three.module.min.js'),
  loader: await moduleURL('examples/jsm/loaders/GLTFLoader.js'),
  'geometry-utils': await moduleURL('examples/jsm/utils/BufferGeometryUtils.js'),
};

const studio = await readFile('src/studio.mjs', 'base64');
modules.studio = 'data:text/javascript;base64,' + studio;
