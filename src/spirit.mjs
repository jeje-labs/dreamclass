import { writeFile } from 'node:fs/promises';
import { createCanvas, loadImage } from '@napi-rs/canvas';
import { illuminate, dust } from './spirit-light.mjs';
export { sparkle } from './spirit-light.mjs';

export async function exportSpirit(role) {
  const image = await loadImage('png/' + role + '-sleep.png');
  const canvas = createCanvas(image.width, image.height);
  const pen = canvas.getContext('2d');
  const mask = createCanvas(image.width, image.height).getContext('2d');
  illuminate(pen, image, mask, role);
  await writeFile('png/' + role + '-spirit.png', canvas.toBuffer('image/png'));
  dust(pen);
  await writeFile('png/' + role + '-sparkles.png', canvas.toBuffer('image/png'));
}
