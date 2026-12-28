import { liveEye, liveMouth } from './expressions.mjs';
import {
  deform,
  group,
  oval,
  palette as color,
  patch,
  point,
  revolve,
  sides,
  stroke,
  taperedHead,
  turn,
} from './forms.mjs';

function hood(head) {
  const rim = revolve(head, color.orange, [
    [0, -225],
    [102, -209],
    [181, -161],
    [231, -88],
    [249, -14],
    [242, 70],
    [228, 114],
    [213, 134],
    [199, 138],
    [191, 129],
    [190, 105],
    [179, 76],
    [0, 65],
  ]);
  rim.geometry.rotateX(Math.PI / 2);
  deform(rim, (p) => {
    const lower = Math.max(0, -p.y / 210);
    const fold = lower ** 3 * Math.exp(-Math.abs(p.x) / 34) * Math.max(0, p.z / 135);
    p.x *= 1 - (0.058 * p.y) / 248;
    p.y = 0.915 * p.y + 29 - (15 * p.z) / 135 - 36 * fold;
  });
}

function ears(head, mentor) {
  for (const side of sides) {
    const center = mentor ? [side * 201, 176, -23] : [side * 174, 217, -33];
    const radius = mentor ? 94 : 88;
    const ear = oval(head, mentor ? color.sun : color.cream, center, [radius, radius, 70]);
    ear.name = side === 1 ? 'EarL' : 'EarR';
    ear.rotation.y = side * 0.24;
    deform(ear, (p) => {
      if (p.z > 0) p.z -= 0.25 * Math.exp(-((Math.hypot(p.x, p.y) / 0.665) ** 4));
    });
  }
}

function glasses(head, at) {
  const frame = group(head, 'Glasses');
  for (const side of sides) {
    const rim = (t) => at(side * 110 + 78 * Math.cos(turn * t), -5 + 78 * Math.sin(turn * t), 23);
    stroke(frame, color.frames, { path: rim, radius: 7.4, loop: true, steps: 96 });
    const hinge = rim(side === 1 ? 0 : 0.5);
    const temple = (t) => {
      const z = hinge.z - 211 * t;
      const contour = (depth) => 263 * Math.sqrt(1 - (depth / 208) ** 2);
      const rise = (188 - contour(hinge.z) - 7) * (1 - t) ** 6;
      return point(side * (contour(z) + 7 + rise - 6 * t ** 10), hinge.y + 13 * t - 17 * t ** 9, z);
    };
    stroke(frame, color.frames, { path: temple, radius: 4.6 });
    oval(frame, color.gold, [side * 191, hinge.y, hinge.z + 4.2], [2.7, 2.7, 2.7]);
  }
  const bridge = (t) => at(62 * t - 31, 16 + 7 * Math.sin(Math.PI * t), 20);
  stroke(frame, color.frames, { path: bridge, radius: 7.5 });
}

function eye(head, { mentor, mood, at }, side) {
  const x = side * (mentor ? 90 : 85);
  const y = mentor ? -9 : 20;
  if (mood === 'sleep') {
    stroke(head, color.frames, {
      path: (t) => at(x + 59 * (t - 0.5), y - 11 * Math.sin(t * Math.PI), 4),
      radius: 4,
    });
    return;
  }
  const iris = x - (mentor ? 0 : 4) * side + (mood === 'worry' ? 4 : 0);
  const gaze = y - (mood === 'worry' ? 7 : 0);
  const dome = (px, py, offset) => {
    const d = ((px - iris) / 41) ** 2 + ((py - gaze) / 45) ** 2;
    return at(px, py, offset + 9 * Math.max(0, 1 - d));
  };
  const lens = (surface, center, size) => patch(head, surface, { at: dome, center, size, round: true });
  if (!mentor) lens(color.milk, [x, y, 1.4], [41, 45]);
  lens(color.iris, [iris, gaze, 3], mentor ? [32, 36] : [33, 35]);
  lens(color.pupil, [iris, gaze + 2, 4], mentor ? [30, 32] : [30.5, 31]);
  lens(color.shine, [iris - 8, gaze + 14, 5.1], [7.3, 7.6]);
  lens(color.milk, [iris + 12, gaze - 16, 5.2], [2.2, 2.2]);
}

function expression(head, { mentor, mood, at }, side) {
  const height = mentor ? 112 : 111;
  const slope = mood === 'worry' ? -26 : -6;
  const brow = (t) =>
    at(side * ((mentor ? 89 : 72) + 43 * t), height + 5 * Math.sin(Math.PI * t) + slope * (t - 0.5), 2);
  stroke(head, mentor ? color.ochre : color.brows, { path: brow, radius: mentor ? 11 : 6.2 });
}

function mentorMouth(head, at) {
  oval(head, color.nose, at(0, -65, 1).toArray(), [30, 26, 20]);
  stroke(head, color.frames, { path: (t) => at(0, -80 - 62 * t, 3), radius: 3.9 });
  stroke(head, color.frames, {
    path: (t) => at(124 * t - 62, -143 + 20 * (2 * t - 1) ** 2, 3),
    radius: 4.1,
  });
}

function menteeMouth(head, { at, mood }) {
  oval(head, color.nose, at(0, -13, 4).toArray(), [30, 26, 23]);
  if (mood === 'joy' || mood === 'strap') {
    const smileSurface = (x, y, z) => at(x, y + (mood === 'strap' ? 0.0062 : 0.0048) * x * x, z);
    patch(head, color.ink, { at: smileSurface, round: true, center: [0, -93, 3], size: [76, 42] });
    const tongue = (x, y, z) => at(x, y + 0.0031 * x * x, z);
    patch(head, color.tongue, { at: tongue, round: true, center: [0, -110, 5], size: [45, 18] });
    return;
  }
  const worry = mood === 'worry';
  const width = worry ? 34 : 62;
  const path = (t) => at(width * (2 * t - 1), -67 + (worry ? -10 : 19) * (2 * t - 1) ** 2, 3);
  stroke(head, color.ink, { path, radius: 5 });
}

export function addHead(root, { mentor, mood }) {
  const center = mentor ? [0, 882, 17] : [0, 690, 12];
  const head = group(root, 'Head', center);
  if (!mentor) hood(head);
  const shape = mentor
    ? { radii: [263, 241, 208], depth: 0, cheek: 0.115 }
    : { radii: [204, 185, 158], depth: 71, cheek: 0.066 };
  const at = taperedHead(head, mentor ? color.sun : color.cream, shape);
  ears(head, mentor);
  for (const side of sides) {
    if (mood === 'live') liveEye(head, { mentor, at }, side);
    else eye(head, { mentor, mood, at }, side);
    const brow = mood === 'live' ? group(head, side === 1 ? 'BrowL' : 'BrowR') : head;
    expression(brow, { mentor, mood, at }, side);
  }
  if (mentor) glasses(head, at);
  if (mood === 'live') liveMouth(head, { mentor, at });
  else if (mentor) mentorMouth(head, at);
  else menteeMouth(head, { at, mood });
  head.rotation.z = { worry: -0.105, sleep: 0.09, joy: -0.106, strap: -0.047 }[mood] ?? 0;
}
