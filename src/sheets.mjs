import { writeFile } from 'node:fs/promises';
import { createCanvas, loadImage } from '@napi-rs/canvas';
import { exportSpirit, sparkle } from './spirit.mjs';

const cast = [
  { id: 'mongmong', name: '몽몽이', job: '멘티', accent: '#bf4e12', paper: '#fff3de' },
  { id: 'haemong', name: '해몽이', job: '대학생 멘토', accent: '#095882', paper: '#e6f4ff' },
];

function label(pen, text, { x, y, size, weight = 800, color = '#152c48', align = 'left' }) {
  pen.fillStyle = color;
  pen.textAlign = align;
  pen.font = weight + ' ' + size + 'px "Apple SD Gothic Neo", "Noto Sans CJK KR", sans-serif';
  pen.fillText(text, x, y);
}

async function portrait(pen, file, { x, y, size, shadow = false }) {
  if (shadow) {
    pen.save();
    pen.filter = 'blur(14px)';
    pen.fillStyle = '#29244530';
    pen.beginPath();
    pen.ellipse(x, y + size * 0.451, size * 0.127, size * 0.018, 0, 0, Math.PI * 2);
    pen.fill();
    pen.restore();
  }
  const image = await loadImage('png/' + file + '.png');
  pen.drawImage(image, x - size / 2, y - size / 2, size, size);
}

async function characterColumn(pen, role) {
  pen.fillStyle = role.paper;
  pen.fillRect(0, 0, 900, 1220);
  label(pen, role.job, { x: 60, y: 79, size: 32, color: role.accent });
  label(pen, role.name, { x: 56, y: 153, size: 75, weight: 900 });
  pen.fillStyle = role.accent;
  sparkle(pen, 797, 96, 21);
  sparkle(pen, 835, 62, 9);
  const mentee = role.id === 'mongmong';
  await portrait(pen, role.id + '-front', { x: 450, y: 495, size: 680, shadow: true });
  const poses = [
    ['turn', '사선'],
    ['side', '옆모습'],
    ['back', '뒷모습'],
    mentee ? ['worry', '긴장'] : ['joy', '인사'],
  ];
  for (const [index, [view, name]] of poses.entries()) {
    const x = 126 + index * 216;
    await portrait(pen, role.id + '-' + view, { x, y: 978, size: 294 });
    label(pen, name, { x, y: 1161, size: 29, weight: 700, align: 'center', color: role.accent });
  }
}

async function lineup() {
  const page = createCanvas(1800, 1220);
  const pen = page.getContext('2d');
  for (const role of cast) {
    await characterColumn(pen, role);
    pen.translate(900, 0);
  }
  await writeFile('03-angles.png', page.toBuffer('image/png'));
}

async function spirits() {
  const page = createCanvas(1800, 1024);
  const pen = page.getContext('2d');
  const sky = pen.createLinearGradient(0, 0, 1800, 1024);
  sky.addColorStop(0, '#232341');
  sky.addColorStop(1, '#0d304c');
  pen.fillStyle = sky;
  pen.fillRect(0, 0, 1800, 1024);
  for (const [index, role] of cast.entries()) {
    const x = 466 + index * 868;
    await exportSpirit(role.id);
    await portrait(pen, role.id + '-sparkles', { x, y: 472, size: 905 });
    label(pen, role.name, { x, y: 948, size: 47, align: 'center', color: '#fff6db' });
  }
  await writeFile('04-spirits.png', page.toBuffer('image/png'));
}

async function compare(wave) {
  const page = createCanvas(1540, 1450);
  const pen = page.getContext('2d');
  pen.fillStyle = '#fff9ed';
  pen.fillRect(0, 0, page.width, page.height);
  const positions = wave ? [359, 1040] : [451, 1031];
  for (const [index, role] of cast.entries()) {
    const x = positions[index];
    const pose = wave ? 'joy' : index ? 'front' : 'strap';
    await portrait(pen, role.id + '-' + pose, { x, y: 674, size: 1295, shadow: true });
    label(pen, role.name, { x, y: 1360, size: 60, weight: 900, align: 'center', color: role.accent });
    label(pen, role.job, { x, y: 1409, size: 30, weight: 700, align: 'center', color: '#556070' });
  }
  const output = wave ? '02-hands' : '01-pair';
  await writeFile(output + '.png', page.toBuffer('image/png'));
}

await compare(false);
await compare(true);
if (!process.argv.includes('--pair-only')) {
  await lineup();
  await spirits();
}
