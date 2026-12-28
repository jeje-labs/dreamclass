import { writeFile } from 'node:fs/promises';
import { createCanvas, loadImage } from '@napi-rs/canvas';

function silhouette(image, color) {
  const layer = createCanvas(image.width, image.height);
  const pen = layer.getContext('2d');
  pen.drawImage(image, 0, 0);
  pen.globalCompositeOperation = 'source-in';
  pen.fillStyle = color;
  pen.fillRect(0, 0, image.width, image.height);
  return layer;
}

function glow(pen, mask, radius, opacity) {
  pen.save();
  pen.filter = 'blur(' + radius + 'px)';
  pen.globalAlpha = opacity;
  pen.drawImage(mask, 0, 0);
  pen.restore();
}

export function sparkle(pen, x, y, radius) {
  pen.save();
  pen.translate(x, y);
  pen.scale(radius, radius * 1.22);
  pen.beginPath();
  pen.moveTo(0, -1);
  pen.bezierCurveTo(0.1, -0.26, 0.22, -0.095, 1, 0);
  pen.bezierCurveTo(0.22, 0.095, 0.1, 0.26, 0, 1);
  pen.bezierCurveTo(-0.1, 0.26, -0.22, 0.095, -1, 0);
  pen.bezierCurveTo(-0.22, -0.095, -0.1, -0.26, 0, -1);
  pen.fill();
  pen.restore();
}

function dust(pen) {
  pen.fillStyle = '#fff8c4';
  pen.shadowColor = '#ffb138';
  pen.shadowBlur = 16;
  const stars = [
    [291, 297, 22],
    [206, 484, 13],
    [279, 825, 27],
    [410, 993, 14],
    [965, 840, 12],
    [1013, 358, 28],
    [1060, 545, 11],
    [830, 1060, 24],
    [682, 1118, 9],
  ];
  for (const star of stars) sparkle(pen, ...star);
  for (let index = 0; index < 62; index++) {
    const angle = index * 2.39996;
    const distance = 0.72 + 0.27 * Math.sin(index * 31);
    pen.beginPath();
    pen.arc(
      640 + 465 * distance * Math.cos(angle),
      640 + 549 * distance * Math.sin(angle),
      1.8 + (index % 5),
      0,
      Math.PI * 2,
    );
    pen.fill();
  }
}

export async function exportSpirit(role) {
  const image = await loadImage('png/' + role + '-sleep.png');
  const canvas = createCanvas(image.width, image.height);
  const pen = canvas.getContext('2d');
  const rim = silhouette(image, '#fffadf');
  glow(pen, silhouette(image, role === 'mongmong' ? '#ffc55a' : '#81e3ff'), 35, 0.54);
  glow(pen, rim, 9, 0.82);
  pen.globalCompositeOperation = 'destination-out';
  pen.drawImage(image, 0, 0);
  pen.globalCompositeOperation = 'source-over';
  pen.globalAlpha = 0.77;
  pen.drawImage(image, 0, 0);
  pen.globalAlpha = 0.24;
  pen.drawImage(rim, 0, 0);
  pen.globalAlpha = 1;
  await writeFile('png/' + role + '-spirit.png', canvas.toBuffer('image/png'));
  dust(pen);
  await writeFile('png/' + role + '-sparkles.png', canvas.toBuffer('image/png'));
}
