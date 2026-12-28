import { chromium } from 'playwright-core';
import { spawnSync } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { modules } from './modules.mjs';

import { duration } from './motion.mjs';

const fps = 30;
const frameCount = duration * fps;
const clipName = process.argv[2] ?? 'Demo';
const outputs = { Demo: 'motion', Idle: 'idle', Wave: 'wave', Talk: 'talk', Walk: 'walk' };
if (!Object.hasOwn(outputs, clipName)) throw Error('Choose Demo, Idle, Talk, Wave or Walk');
const destination = outputs[clipName] + '.mp4';
const folder = clipName === 'Demo' ? '.cache/preview' : '.cache/' + clipName;

async function prepare(page) {
  const imports = JSON.stringify({ imports: modules });
  await page.setContent('<script type="importmap">' + imports + '</script>');
  const data = await readFile('models/pair-live.glb', 'base64');
  await page.evaluate(
    async ({ data, clipName, fps }) => {
      const { studio } = await import('studio');
      const THREE = await import('three');
      const canvas = document.createElement('canvas');
      const { renderer, pair, animations, draw, scene } = await studio(canvas, data);
      const mixer = new THREE.AnimationMixer(pair);
      mixer.clipAction(animations.find((clip) => clip.name === clipName)).play();
      renderer.setSize(1152, 960, false);
      scene.background = new THREE.Color(0xf4f1e9);
      window.frame = (index) => {
        mixer.setTime(index / fps);
        draw();
        return canvas.toDataURL('image/jpeg', 0.97).split(',')[1];
      };
    },
    { data, clipName, fps },
  );
}

async function frames(page) {
  for (let index = 0; index < frameCount; index++) {
    const image = await page.evaluate((frame) => window.frame(frame), index);
    await writeFile(folder + '/' + String(index).padStart(4, '0') + '.jpg', image, 'base64');
  }
}

await mkdir(folder, { recursive: true });
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--enable-webgl', '--enable-unsafe-swiftshader'],
});
try {
  const page = await browser.newPage();
  page.on('console', (message) => {
    if (message.type() === 'error') console.error(message.text().slice(0, 420));
  });
  await prepare(page);
  await frames(page);
} finally {
  await browser.close();
}
const result = spawnSync(
  'ffmpeg',
  [
    '-y',
    '-v',
    'error',
    '-framerate',
    String(fps),
    '-i',
    folder + '/%04d.jpg',
    '-frames:v',
    String(frameCount),
    '-c:v',
    'libx264',
    '-pix_fmt',
    'yuv420p',
    '-crf',
    '16',
    '-movflags',
    '+faststart',
    destination,
  ],
  { stdio: 'inherit' },
);
if (result.status !== 0) throw Error('Encoding failed');
