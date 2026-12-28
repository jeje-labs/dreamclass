import * as THREE from 'three';
const createCanvas =
  typeof document === 'undefined'
    ? (await import('@napi-rs/canvas')).createCanvas
    : (width, height) => {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        return canvas;
      };
import {
  box,
  deform,
  group,
  material,
  oval,
  palette as color,
  patch,
  point,
  sides,
  revolve,
  stroke,
} from './forms.mjs';

function print(name, canvas) {
  const surface = material(name, 0xffffff);
  // The exporter treats a native canvas data() method as a raw pixel array.
  Object.defineProperty(canvas, 'data', { value: undefined });
  surface.map = new THREE.CanvasTexture(canvas);
  surface.map.colorSpace = THREE.SRGBColorSpace;
  surface.alphaTest = 0.45;
  return surface;
}

function chestPrint(mentor) {
  const canvas = createCanvas(800, 520);
  const pen = canvas.getContext('2d');
  pen.fillStyle = mentor ? '#ff8305' : '#045b92';
  pen.beginPath();
  pen.roundRect(0, 0, mentor ? 718 : 800, 256, 30);
  pen.fill();
  if (mentor) {
    pen.beginPath();
    pen.moveTo(696, 0);
    pen.lineTo(799, 128);
    pen.lineTo(696, 256);
    pen.fill();
  }
  pen.fillStyle = '#fff7dc';
  pen.textAlign = 'center';
  pen.font = 'bold 221px Arial, sans-serif';
  pen.fillText('DREAM', mentor ? 357 : 400, 208, mentor ? 642 : 730);
  pen.fillText('CLASS', mentor ? 357 : 400, 482, mentor ? 652 : 750);
  return print('DREAM CLASS', canvas);
}

function backpack(torso) {
  const bag = group(torso, 'Backpack', [0, 161, -150]);
  box(bag, color.bag, { center: [0, 0, 0], size: [302, 302, 148], radius: 57 });
  box(bag, color.bag, { center: [0, -42, -75], size: [244, 151, 72], radius: 29 });
  const zip = (t) => point(118 * Math.cos(Math.PI * t), 55 + 26 * Math.sin(Math.PI * t), -74);
  stroke(bag, color.gold, { path: zip, radius: 4 });
  box(bag, color.gold, { center: [108, 53, -81], size: [18, 36, 12], radius: 5 });
  for (const side of sides) {
    const path = (t) =>
      point(side * (119 + 36 * t), 277 - 221 * t, 72 + 50 * Math.sin(t * Math.PI) - 45 * t);
    stroke(torso, color.bag, { path, radius: 16 });
    for (const edge of sides) {
      stroke(torso, color.bag, { path: (t) => path(t).add(point(edge * 10, 0, 11.6)), radius: 1.55 });
    }
  }
}

export function chestDepth(body) {
  const { position, uv } = body.geometry.attributes;
  const profile = [];
  for (let i = 0; i < position.count && uv.getX(i) === 0; i++) {
    profile.push({ height: position.getY(i), radius: position.getZ(i) });
  }
  return (x, y) => {
    const upper = profile.findIndex((row) => row.height >= y);
    const a = profile[upper - 1];
    const b = profile[upper];
    const fraction = (y - a.height) / (b.height - a.height);
    const radius = THREE.MathUtils.lerp(a.radius, b.radius, fraction);
    return body.scale.z * Math.sqrt(Math.max(0, radius ** 2 - x ** 2));
  };
}

function collarPanel(torso, depth, side) {
  const cloth = new THREE.BoxGeometry(104, 62, 7, 52, 32, 8);
  const flap = new THREE.Mesh(cloth, color.milk);
  torso.add(flap);
  flap.name = side < 0 ? 'Collar.R' : 'Collar.L';
  deform(flap, (p) => {
    const core = p.clone().clamp(point(-48.6, -27.6, -0.1), point(48.6, 27.6, 0.1));
    p.sub(core).setLength(3.4).add(core);
    const u = p.x / 104 + 0.5;
    const v = p.y / 62 + 0.5;
    const tip = Math.sqrt((u - 0.57) ** 2 + 0.003);
    const lowerEdge = 228.5 + 54 * tip + 119 * Math.max(0, u - 0.57) ** 2;
    const roll = 6 * u ** 3 * Math.sin(Math.PI * v);
    const x = THREE.MathUtils.lerp(7 + 85 * u, 41 + 41 * u, v) + roll;
    const y = THREE.MathUtils.lerp(lowerEdge, 294 - 1.5 * u, v);
    const fold = 4 * Math.sin(Math.PI * v) * Math.sin(Math.PI * u);
    p.set(x, y, depth(x, y) + p.z + 3 + fold);
  });
  flap.scale.x = side;
}

function collar(torso, body) {
  const depth = chestDepth(body);
  const inset = (x, y, z) => point(x, y, depth(x, y) + z);
  patch(torso, color.milk, { at: inset, center: [0, 275, 1.3], size: [49, 16], round: true });
  patch(torso, color.sun, { at: inset, center: [0, 282, 2.5], size: [38, 13], round: true });
  for (const side of sides) collarPanel(torso, depth, side);
}

function sweater(torso, mentor) {
  const cloth = mentor ? color.indigo : color.orange;
  const hem = mentor ? color.navy : color.seam;
  const body = revolve(torso, cloth, [
    [0, 17],
    [116, 16],
    [156, 22],
    [169, 39],
    [170, 81],
    [163, 179],
    [147, 244],
    [117, 284],
    [61, 301],
    [0, 302],
  ]);
  deform(body, (p) => {
    const angle = Math.atan2(p.x, p.z);
    const wave = 6 * Math.sin(3 * angle) + 2 * Math.cos(7 * angle);
    const fold = (p.y - 58 - wave) / 11;
    const ripple = 2.8 * Math.exp(-fold * fold) - 1.8 * Math.exp(-((fold - 1.3) ** 2));
    p.x *= 1 + ripple / 170;
    p.z *= 1 + ripple / 170;
  });
  body.scale.z = 0.814;
  if (mentor) collar(torso, body);
  const band = revolve(torso, hem, [
    [0, 1],
    [148, 1],
    [161, 4],
    [167, 12],
    [167, 28],
    [163, 36],
    [131, 38],
    [0, 38],
  ]);
  deform(band, (p) => {
    const angle = Math.atan2(p.x, p.z);
    const rib = 0.0038 * Math.cos(angle * 46);
    p.x *= 1 + rib;
    p.z *= 1 + rib;
  });
  band.scale.z = 0.814;
  const front = (x, y, z) => {
    const radius = 170 - 0.00085 * (y - 80) ** 2;
    return point(x, y, 0.814 * Math.sqrt(radius ** 2 - x ** 2) + z);
  };
  patch(torso, chestPrint(mentor), {
    at: front,
    center: [mentor ? 10 : 0, 141, 4],
    size: mentor ? [108, 61] : [99, 66],
  });
}

export function addTorso(root, { mentor, floating }) {
  const torso = group(root, 'Torso', [0, mentor ? 300 : 228, 0]);
  if (mentor) torso.scale.set(1.117, 1.312, 1.12);
  sweater(torso, mentor);
  if (!mentor && !floating) backpack(torso);
}
