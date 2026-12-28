import { chromium } from 'playwright-core';
import { spawnSync } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const threePath = 'node_modules/three/';
const moduleNames = [
  'spirit-scenes',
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
const seconds = 5;
const frames = fps * seconds;
const allScenes = [
  'day1-registration',
  'day1-welcome',
  'day1-team',
  'day1-meal',
  'day2-sleep',
  'day2-whisper',
  'day2-pharmacy',
  'day2-study',
  'day3-stutter',
  'day3-dreaming',
  'day4-change',
  'day4-spirit',
];
const selected = process.argv.slice(2).length ? process.argv.slice(2) : allScenes;
const sourceDir = '.cache/spirit-video';
const outputDir = 'spirit-video';

const asModule = (source) => 'data:text/javascript;base64,' + Buffer.from(source).toString('base64');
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
  const page = await browser.newPage({ viewport: { width: 720, height: 720 }, deviceScaleFactor: 1 });
  await page.setContent(
    '<script type="importmap">' +
      JSON.stringify({ imports: await imports() }) +
      '</script><canvas id="canvas"></canvas>',
  );
  await page.evaluate(async () => {
    const { createSpiritScene } = await import('dreamclass/spirit-scenes');
    const canvas = document.getElementById('canvas');
    const view = await createSpiritScene(canvas, 'day1-registration');
    view.renderer.setSize(720, 720, false);
    window.spirit = view;
  });
  for (const scene of selected) {
    const folder = sourceDir + '/' + scene;
    await mkdir(folder, { recursive: true });
    await page.evaluate((scene) => window.spirit.setScene(scene), scene);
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
