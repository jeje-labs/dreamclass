import { palette as color, patch, oval } from './forms.mjs';
import { blendShape } from './morphs.mjs';

function eyeLayer(head, face, { surface, center, size, moving, part }) {
  const { at, x, y, iris, side } = face;
  const lens = (px, py, z) => {
    const depth = 1 - ((px - iris) / 41) ** 2 - ((py - y) / 45) ** 2;
    return at(px, py, z + 9 * Math.max(0, depth));
  };
  const layer = patch(head, surface, { at: lens, round: true, center, size });
  layer.name = part;
  layer.userData.lid = side;
  blendShape(layer, 'Blink', (p) => {
    const curve = y - 11 + 0.011 * (p.x - x) ** 2;
    const ink = part === 'Iris';
    const height = ink ? 0.105 : 0.003;
    p.copy(
      at(
        p.x,
        curve + height * (p.y - y),
        ink ? 4.8 : part === 'White' ? 0.25 : part === 'Pupil' ? 4.6 : 4.3,
      ),
    );
  });
  if (!moving) return;
  for (const sign of [-1, 1]) {
    blendShape(layer, sign === 1 ? 'LookRight' : 'LookLeft', (p) => {
      const height = p.z - lens(p.x, p.y, 0).z;
      p.copy(lens(p.x + sign * (face.mentor ? 10 : 5.5), p.y, height));
    });
  }
}

export function liveEye(head, { mentor, at }, side) {
  const x = side * (mentor ? 90 : 85),
    y = mentor ? -9 : 20;
  const iris = x - side * (mentor ? 0 : 3);
  const face = { at, x, y, iris, mentor, side };
  const layer = (part, surface, center, size, moving = true) =>
    eyeLayer(head, face, { part, surface, center, size, moving });
  if (!mentor) layer('White', color.milk, [x, y, 1.4], [41, 45], false);
  layer('Iris', color.iris, [iris, y, 3], mentor ? [32, 36] : [33, 35]);
  layer('Pupil', color.pupil, [iris, y + 2, 4], [30, 31]);
  layer('Highlight', color.shine, [iris - 8, y + 14, 5.1], [7.3, 7.6]);
  layer('Bounce', color.milk, [iris + 12, y - 16, 5.2], [2.2, 2.2]);
}

function mouthLayer(head, at, mentor, tongue) {
  const base = mentor ? -143 : -67;
  const mesh = patch(head, tongue ? color.tongue : color.ink, {
    at: (u, v) => at(63 * u, base + 19 * u * u + v * (tongue ? 0.4 : 5), tongue ? -1 : 4),
    round: true,
    center: [0, 0, 0],
    size: [1, 1],
  });
  mesh.name = tongue ? 'Tongue' : 'Lips';
  mesh.userData.mouth = true;
  for (const round of [false, true]) {
    blendShape(mesh, round ? 'Round' : 'Open', (p, i) => {
      const u = p.x / 63;
      const v = (p.y - base - 19 * u * u) / (tongue ? 0.4 : 5);
      const width = round ? 34 : mentor ? 59 : 73;
      const radius = mentor ? 27 : 39;
      const x = width * u * (tongue ? 0.58 : 1);
      const curve = (round ? 2 : mentor ? 12 : 26) * u * u;
      const center = base + (mentor ? 7 : -20);
      const y = tongue
        ? center + radius * (v * 0.32 - 0.46) + curve * 0.28
        : center + radius * v + curve;
      p.copy(at(x, y, tongue ? 11 : 6));
    });
  }
}

export function liveMouth(head, { mentor, at }) {
  const y = mentor ? -65 : -13;
  oval(head, color.nose, at(0, y, mentor ? 1 : 4).toArray(), [30, 26, mentor ? 20 : 23]);
  if (mentor) {
    const line = patch(head, color.frames, { at, center: [0, -111, 3.2], size: [3.9, 31] });
    line.name = 'Philtrum';
    line.userData.connect = true;
    blendShape(line, 'Shorten', (p) => p.copy(at(p.x, -80 + (p.y + 80) * 0.52, 4)));
  }
  mouthLayer(head, at, mentor, false);
  mouthLayer(head, at, mentor, true);
}
