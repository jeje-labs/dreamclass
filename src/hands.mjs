import { BufferGeometry, Float32BufferAttribute, Mesh } from 'three';
import { MarchingCubes } from 'three/addons/objects/MarchingCubes.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { palette } from './forms.mjs';

const cache = new Map();
const resolution = 68;
const extent = 89;

function blend(a, b, radius) {
  const overlap = Math.max(0, radius - Math.abs(a - b));
  return Math.min(a, b) - (overlap * overlap) / (4 * radius);
}

function capsule(start, end, radius) {
  const [x0, y0, z0] = start;
  const [dx, dy, dz] = end.map((value, index) => value - start[index]);
  const squared = dx * dx + dy * dy + dz * dz;
  return (x, y, z) => {
    const u = x - x0,
      v = y - y0,
      w = z - z0;
    const t = Math.min(1, Math.max(0, (dx * u + dy * v + dz * w) / squared));
    return Math.sqrt((u - dx * t) ** 2 + (v - dy * t) ** 2 + (w - dz * t) ** 2) - radius;
  };
}

function digit(index, pose) {
  const spread = pose === 'wave';
  const grip = pose === 'grip';
  const x = index * (spread ? 33 : 27);
  const length = (spread ? 78 : grip ? 61 : 55) - Math.abs(index) * 7;
  const joint = [x, length - 14, grip ? 10 : 4];
  const end = [x * (spread ? 1.1 : 1), length, grip ? -13 : spread ? 6 : 13];
  const base = capsule([index * 24, 29, grip ? 17 : 0], joint, 16);
  const tip = capsule(joint, end, 15.5);
  return (x, y, z) => blend(base(x, y, z), tip(x, y, z), 3.8);
}

function sculpture(pose) {
  const fingers = [-1, 0, 1].map((index) => digit(index, pose));
  const thumbEnd = { wave: [-54, 39, 14], grip: [-28, 55, -25], rest: [-38, 38, 21] };
  const thumb = capsule([-26, 10, 3], thumbEnd[pose], 17);
  return (x, y, z) => {
    const palm = Math.sqrt((x * 0.83) ** 2 + ((y - 19) * 0.87) ** 2 + (z * 1.12) ** 2) - 35;
    let digits = Infinity;
    for (const sample of fingers) digits = blend(digits, sample(x, y, z), 5);
    return blend(blend(palm, digits, 12), thumb(x, y, z), 10);
  };
}

function handSurface(pose) {
  const surface = new MarchingCubes(resolution, palette.cream, false, false, 48000);
  const sample = sculpture(pose);
  const coord = (i) => extent * ((2 * i) / resolution - 1);
  surface.isolation = 0;
  for (let i = 0; i < surface.field.length; i++) {
    const x = coord(i % resolution);
    const y = coord(Math.floor(i / resolution) % resolution) + 31;
    const z = coord(Math.floor(i / resolution ** 2));
    surface.field[i] = -sample(x, y, z);
  }
  surface.update();
  const mesh = new BufferGeometry();
  for (const key of ['position', 'normal']) {
    const values = surface.geometry.attributes[key].array.slice(0, 3 * surface.count);
    mesh.setAttribute(key, new Float32BufferAttribute(values, 3));
  }
  mesh.normalizeNormals();
  mesh.scale(extent, extent, extent);
  mesh.translate(0, 31, 0);
  return mergeVertices(mesh);
}

export function hand(parent, { mentor, side, pose }) {
  if (!cache.has(pose)) cache.set(pose, handSurface(pose));
  const skin = new Mesh(cache.get(pose), mentor ? palette.sun : palette.cream);
  skin.name = 'Paw-' + pose;
  skin.scale.x = side;
  parent.add(skin);
}
