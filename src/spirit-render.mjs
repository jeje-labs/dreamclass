import { spiritDays, clipSeconds as seconds } from './spirit-scenes.mjs';
import { chromium } from 'playwright-core';
import { spawnSync } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const threePath = 'node_modules/three/';
const moduleNames = [
  'spirit-scenes',
  'spirit-acting',
  'spirit-circle',
  'spirit-group',
  'spirit-fair',
  'spirit-meals',
  'meal-table',
  'spirit-light',
  'spirit-float',
  'spirit-props',
  'browser-canvas',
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
];
const addonFiles = [
  'geometries/RoundedBoxGeometry.js',
  'objects/MarchingCubes.js',
  'utils/BufferGeometryUtils.js',
];
const fps = 30;
const frames = fps * seconds;
const allScenes = spiritDays.flatMap((day) => day.scenes.map(([id]) => id));
const selected = process.argv.slice(2).length ? process.argv.slice(2) : allScenes;
const sourceDir = '.cache/spirit-video';
const outputDir = 'spirit-video';

const asModule = (source) =>
  'data:text/javascript;base64,' + Buffer.from(source).toString('base64');
async function readSource(path) {
  return readFile(path, 'utf8');
}
async function imports() {
  const map = { three: asModule(await readSource(threePath + 'build/three.module.min.js')) };
  for (const file of addonFiles) {
    const source = await readSource(threePath + 'examples/jsm/' + file);
    map['three/addons/' + file] = asModule(source);
  }
  for (const name of moduleNames) {
    const source = await readSource('src/' + name + '.mjs');
    map['dreamclass/' + name] = asModule(
      source
        .replaceAll(/from '\.\/([\w-]+)\.mjs'/g, "from 'dreamclass/$1'")
        .replaceAll("from '@napi-rs/canvas'", "from 'dreamclass/browser-canvas'"),
    );
  }
  map['@napi-rs/canvas'] = map['dreamclass/browser-canvas'];
  return map;
}

await mkdir(sourceDir, { recursive: true });
await mkdir(outputDir, { recursive: true });
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--enable-webgl', '--enable-unsafe-swiftshader'],
});
try {
  const page = await browser.newPage({
    viewport: { width: 720, height: 720 },
    deviceScaleFactor: 1,
  });
  await page.setContent(
    '<script type="importmap">' +
      JSON.stringify({ imports: await imports() }) +
      '</script><canvas id="canvas"></canvas>',
  );
  await page.evaluate(async () => {
    const { createSpiritScene } = await import('dreamclass/spirit-scenes');
    const canvas = document.getElementById('canvas');
    const view = await createSpiritScene(canvas);
    view.resize(720, 720);
    window.spirit = view;
  });
  for (const scene of selected) {
    if (!allScenes.includes(scene)) throw new Error('Unknown scene ' + scene);
    const folder = sourceDir + '/' + scene;
    await mkdir(folder, { recursive: true });
    await page.evaluate((scene) => {
      if (scene.startsWith('group-')) window.spirit.resize(960, 540);
      else if (['day1-team', 'day1-lunch', 'day1-dinner'].includes(scene))
        window.spirit.resize(1080, 1080);
      else window.spirit.resize(720, 720);
      window.spirit.setScene(scene);
    }, scene);
    for (let index = 0; index < frames; index++) {
      const image = await page.evaluate((time) => {
        window.spirit.renderAt(time);
        return document.getElementById('canvas').toDataURL('image/png').split(',')[1];
      }, index / fps);
      await writeFile(folder + '/' + String(index).padStart(4, '0') + '.png', image, 'base64');
    }
    const video = outputDir + '/' + scene + '.mov';
    const result = spawnSync(
      'ffmpeg',
      [
        '-y',
        '-v',
        'error',
        '-framerate',
        String(fps),
        '-i',
        folder + '/%04d.png',
        '-frames:v',
        String(frames),
        '-c:v',
        'prores_ks',
        '-profile:v',
        '4',
        '-pix_fmt',
        'yuva444p10le',
        ...(scene.startsWith('group-') || ['day1-team', 'day1-lunch', 'day1-dinner'].includes(scene)
          ? ['-alpha_bits', '8', '-qscale:v', '9']
          : []),
        video,
      ],
      { stdio: 'inherit' },
    );
    if (result.status !== 0) throw new Error('Alpha ProRes encoding failed for ' + scene);
    console.log(scene, video);
  }
} finally {
  await browser.close();
}
