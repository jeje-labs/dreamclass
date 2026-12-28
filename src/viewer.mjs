import { readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const three = 'node_modules/three/';
const modules = [
  'controls',
  'cast',
  'studio',
  'rig',
  'motion',
  'gait',
  'morphs',
  'characters',
  'forms',
  'expressions',
  'face',
  'hands',
  'sleeves',
  'outfit',
  'browser-canvas',
  'spirit-scenes',
  'spirit-acting',
  'spirit-circle',
  'spirit-arrival',
  'spirit-group',
  'spirit-fair',
  'spirit-meals',
  'meal-table',
  'spirit-light',
  'spirit-float',
  'spirit-flight',
  'spirit-props',
  'spirit-controls',
  'scene-notes',
  'notes-panel',
];
const addons = [
  'controls/OrbitControls.js',
  'objects/MarchingCubes.js',
  'utils/BufferGeometryUtils.js',
  'geometries/RoundedBoxGeometry.js',
];

const readText = (path) => readFile(path, 'utf8');
const asModule = (source) =>
  'data:text/javascript;base64,' + Buffer.from(source).toString('base64');

async function embeddedImports() {
  const imports = { three: asModule(await readText(three + 'build/three.module.min.js')) };
  for (const file of addons) {
    imports['three/addons/' + file] = asModule(await readText(three + 'examples/jsm/' + file));
  }
  for (const name of modules) {
    const source = await readText('src/' + name + '.mjs');
    // Embedded modules have no directory for resolving relative imports.
    imports['dreamclass/' + name] = asModule(
      source
        .replaceAll(/from '\.\/([\w-]+)\.mjs'/g, "from 'dreamclass/$1'")
        .replaceAll("from '@napi-rs/canvas'", "from 'dreamclass/browser-canvas'"),
    );
  }
  imports['@napi-rs/canvas'] = imports['dreamclass/browser-canvas'];
  return { imports };
}

async function embeddedMedia(videoDirectory) {
  const files = {};
  for (const file of await readdir('docs/examples')) {
    if (!/\.(png|jpg)$/.test(file)) continue;
    const path = 'docs/examples/' + file;
    const type = file.endsWith('.png') ? 'image/png' : 'image/jpeg';
    files[path] = 'data:' + type + ';base64,' + (await readFile(path, 'base64'));
  }
  for (const clip of [
    'preview.mp4',
    'whisper-preview.mp4',
    'pharmacy-preview.mp4',
    'team-preview.mp4',
    'meals-preview.mp4',
  ]) {
    try {
      const preview = await readFile(join('camp-audio', clip), 'base64');
      files['camp-' + clip] = 'data:video/mp4;base64,' + preview;
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }
  if (videoDirectory) {
    const available = await readdir(videoDirectory);
    for (const clip of ['motion.mp4', 'idle.mp4', 'wave.mp4', 'walk.mp4', 'comparison.mp4']) {
      if (!available.includes(clip)) continue;
      files[clip] =
        'data:video/mp4;base64,' + (await readFile(join(videoDirectory, clip), 'base64'));
    }
  }
  return files;
}

const template = await readText('index.html');
const style = await readText('src/viewer.css');
const gallery = await readText('src/gallery.js');
const license = await readText(three + 'LICENSE');
const map = await embeddedImports();
const files = await embeddedMedia(process.argv[2]);
const guidePath = (await readdir('.')).includes('편집노트.html')
  ? '편집노트.html'
  : 'https://jejelabs.com/dreamclass/notes/';
const page = template
  .replace('href="notes/"', 'href="' + guidePath + '"')
  .replace(
    /<link rel="stylesheet" href="src\/viewer\.css"\s*\/>/,
    () => '<style>' + style + '</style>',
  )
  .replace(
    /<script type="importmap">[\s\S]*?<\/script>/,
    () => '<!-- ' + license + ' -->\n<script type="importmap">' + JSON.stringify(map) + '</script>',
  )
  .replace('<script src="src/gallery.js"></script>', () => '<script>' + gallery + '</script>')
  .replace('./src/controls.mjs', 'dreamclass/controls')
  .replace('./src/spirit-controls.mjs', 'dreamclass/spirit-controls')
  .replace(
    /<script type="application\/json" id="files">[\s\S]*?<\/script>/,
    () => '<script type="application/json" id="files">' + JSON.stringify(files) + '</script>',
  );
await writeFile('3D.html', page);
