import { readFile } from 'node:fs/promises';

const threePath = 'node_modules/three/';
async function moduleURL(path) {
  const source = await readFile(threePath + path, 'utf8');
  const code = source.replace("'../utils/BufferGeometryUtils.js'", "'geometry-utils'");
  return 'data:text/javascript;base64,' + Buffer.from(code).toString('base64');
}

export const modules = {
  three: await moduleURL('build/three.module.min.js'),
  controls: await moduleURL('examples/jsm/controls/OrbitControls.js'),
  loader: await moduleURL('examples/jsm/loaders/GLTFLoader.js'),
  'geometry-utils': await moduleURL('examples/jsm/utils/BufferGeometryUtils.js'),
};

for (const name of ['studio', 'motion']) {
  const source = await readFile('src/' + name + '.mjs', 'base64');
  modules[name] = 'data:text/javascript;base64,' + source;
}
