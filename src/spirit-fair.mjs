import { MathUtils } from 'three';
import { box, group, material, sides } from './forms.mjs';
import { sample } from './motion.mjs';
import { sparkle } from './spirit-light.mjs';

const ease = MathUtils.smootherstep;
const pulse = (time, peak, width) => 1 - ease(Math.abs(time - peak), 0, width);
export const fairMentor = 'day2-pharmacy-haemong';
export const fairMentee = 'day2-pharmacy-mongmong';

function notebook(desk) {
  const book = group(desk, 'Study notes', [-12, 406, 290]);
  book.rotation.y = -0.08;
  const cover = material('Jade book cover', 0x168e84);
  const paper = material('Warm paper', 0xfff9e5);
  const ink = material('Note lines', 0x87aea7);
  box(book, cover, { center: [0, 2, 0], size: [262, 5, 157], radius: 2 });
  for (const side of sides) {
    const page = group(book, 'Page', [side * 63, 11, 0]);
    page.rotation.z = side * 0.05;
    box(page, paper, { center: [0, 0, 0], size: [123, 15, 147], radius: 6 });
    for (let row = 0; row < 5; row++) {
      box(page, ink, {
        center: [-5, 7.6, 42 - row * 19],
        size: [row === 4 ? 50 : 85, 0.8, 2],
        radius: 0.4,
      });
    }
  }
  const pencil = group(book, 'Pencil', [155, 6, 0]);
  pencil.rotation.y = 0.26;
  box(pencil, material('Yellow pencil', 0xf5a128), {
    center: [0, 0, 0],
    size: [13, 13, 137],
    radius: 6,
  });
  box(pencil, material('Pink eraser', 0xe77969), {
    center: [0, 0, 65],
    size: [14, 14, 17],
    radius: 5,
  });
}

export function studyDesk(mentor) {
  const furniture = group(mentor, 'Lecture desk');
  const oak = material('Honey maple', 0xe9ad66);
  const edge = material('Maple edge', 0xc98848);
  const steel = material('Sage frame', 0x407c79);
  box(furniture, oak, { center: [0, 390, 298], size: [830, 32, 331], radius: 15 });
  box(furniture, edge, { center: [0, 369, 298], size: [806, 14, 310], radius: 6 });
  box(furniture, steel, { center: [0, 218, -58], size: [478, 38, 315], radius: 18 });
  box(furniture, oak, { center: [0, 392, -191], size: [501, 191, 38], radius: 18 });
  for (const side of sides) {
    const x = side * 352;
    box(furniture, steel, { center: [x, 237, 315], size: [36, 264, 40], radius: 15 });
    box(furniture, steel, { center: [x, 105, 313], size: [45, 25, 262], radius: 12 });
    box(furniture, steel, { center: [side * 198, 158, -65], size: [32, 113, 33], radius: 14 });
    box(furniture, steel, { center: [side * 198, 100, -35], size: [42, 24, 230], radius: 11 });
    box(furniture, steel, { center: [side * 198, 270, -183], size: [32, 179, 32], radius: 12 });
  }
  notebook(furniture);
  return furniture;
}

export function dressing(time) {
  return ease(time, 2.04, 2.72);
}

export function listenAtDesk(actor, time) {
  const pose = sample('Idle', actor.name, time);
  const nod = pulse(time, 0.72, 0.39) + 0.82 * pulse(time, 1.49, 0.32);
  const notice = pulse(time, 2.72, 0.94);
  const smile = ease(time, 2.95, 3.8);
  actor.position.set(0.08, -0.03, -0.5);
  actor.rotation.y = -0.29;
  pose.lean = 0.025 + 0.028 * nod + 0.035 * notice;
  pose.twist = pose.sway = pose.tilt = 0;
  pose.nod = -0.085 + 0.16 * nod + 0.31 * notice - 0.04 * smile;
  pose.yaw = -0.16 + 0.22 * notice + 0.29 * smile;
  pose.roll = 0.035 + 0.05 * smile;
  pose.gaze = -0.39 + 0.54 * notice + 0.43 * smile;
  pose.brows = 0.52 * notice + 0.3 * smile;
  pose.open = 0.37 * notice + 0.49 * smile;
  pose.round = notice;
  pose.legL = pose.legR = 1.4;
  pose.kneeL = 1.25;
  pose.kneeR = 1.45;
  pose.armL = pose.armR = -0.085;
  // Counter the forward lean to keep both palms on the desktop during the nods.
  const restingAngle = 0.94 + 0.028 * nod;
  pose.swingL = restingAngle + 0.38 * notice;
  pose.swingR = restingAngle + 0.33 * notice;
  pose.palmL = pose.palmR = 0.95 - 0.75 * notice;
  pose.spreadL = pose.spreadR = -0.29 + 0.55 * notice;
  return pose;
}

export function sitOnShoulder(actor, time) {
  const pose = sample('Idle', actor.name, time);
  const arrive = ease(time, 0.09, 1.22);
  const settle = ease(time, 0.85, 1.66);
  const wave = ease(time, 1.87, 2.56) - ease(time, 3.71, 4.48);
  const turn = ease(time, 1.18, 2.14) - 0.52 * ease(time, 3.9, 4.95);
  const bounce = pulse(time, 1.36, 0.33);
  actor.scale.multiplyScalar(1.07 * (0.03 + 0.97 * arrive + 0.026 * bounce));
  actor.position.set(
    0.12 + 0.52 * (1 - arrive),
    0.2 + 1.24 * (1 - arrive) + 0.25 * (1 - settle) - 0.058 * bounce,
    0,
  );
  actor.rotation.y = -0.4 + 0.32 * (1 - arrive);
  pose.lean = -0.04 + 0.08 * bounce;
  pose.yaw = -0.34 * turn;
  pose.nod = -0.14 * turn + 0.14 * bounce + 0.07 * pulse(time, 3.7, 0.32);
  pose.roll = 0.06 + 0.07 * Math.sin(time * 3) * wave;
  pose.gaze = -0.68 * turn;
  pose.blink = Math.max(pose.blink, 1 - ease(time, 0.86, 1.2));
  pose.open = 0.12 * arrive + 0.48 * wave;
  pose.brows = 0.31 * wave;
  pose.seatWidth = 7 * settle;
  pose.seatDrop = -19 * settle;
  pose.seatDepth = 46 * settle;
  pose.legL = pose.legR = 0.38 + 0.94 * settle;
  pose.kneeR = 0.22 + settle * (0.94 + 0.17 * Math.sin(time * 4));
  pose.kneeL = 0.2 + settle * (0.84 - 0.17 * Math.sin(time * 4));
  pose.armL = 0.18 + 0.77 * (1 - settle) + wave * (1.22 + 0.12 * Math.sin(time * 10));
  pose.elbowL = 0.18 + 0.61 * wave;
  pose.wristL = wave * (0.19 + 0.28 * Math.sin(time * 10 - 0.63));
  pose.palmL = pose.spreadL = wave;
  pose.armR = 0.18 + 0.74 * (1 - settle);
  pose.swingR = 0.37;
  pose.spreadR = -0.27;
  return pose;
}

export function fairLight(pen, time, mentor) {
  const { width, height } = pen.canvas;
  const unit = Math.min(width, height);
  const progress = mentor ? (time - 1.96) / 1.25 : time / 1.84;
  if (progress < 0 || progress >= 1) return;
  pen.save();
  pen.translate(width / 2, height * 0.55);
  pen.scale(unit, unit);
  pen.fillStyle = mentor ? '#e5fffc' : '#fff2bf';
  pen.shadowColor = mentor ? '#6cffee' : '#ffc057';
  pen.shadowBlur = unit * 0.022;
  for (let i = 0; i < 16; i++) {
    const age = (progress - (i % 5) * 0.08) / 0.68;
    if (age <= 0 || age >= 1) continue;
    const angle = i * 2.4;
    const radius = (mentor ? 0.17 : 0.08) + age * 0.22;
    pen.globalAlpha = Math.sin(age * Math.PI);
    sparkle(
      pen,
      Math.cos(angle) * radius,
      0.13 + 0.49 * radius * Math.sin(angle) - age * 0.32,
      i % 3 ? 0.005 : 0.017,
    );
  }
  pen.restore();
}
