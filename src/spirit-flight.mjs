import { MathUtils, Vector3 } from 'three';
import { sparkle } from './spirit-light.mjs';

export const flights = [
  [
    'flight-mongmong',
    '몽몽이 · 오른쪽 위로 날아가기',
    '몽몽이가 두 팔을 펴고 금빛 별을 남기며 오른쪽 위로 날아갑니다.',
  ],
  [
    'flight-haemong',
    '해몽이 · 왼쪽 위로 날아가기',
    '해몽이가 하늘빛 별을 따라 왼쪽 위로 날아갑니다.',
  ],
  [
    'flight-together',
    '둘이 함께 · 하늘로 날아가기',
    '몽몽이와 해몽이가 서로를 향해 기울었다가 나란히 하늘로 멀어집니다.',
  ],
];

const ease = MathUtils.smootherstep;
const windowed = (time, start, peak, end) => ease(time, start, peak) - ease(time, peak, end);

function arc(time, mentor, paired) {
  const direction = mentor ? -1 : 1;
  const local = time - (paired && mentor ? 0.18 : 0);
  const rise = ease(local, 0.08, 2.32);
  const away = ease(time, 2.6, 4.64);
  const glide = windowed(local, 0.56, 1.83, 3.06);
  const turn = windowed(local, 1.5, 2.81, 3.82);
  const drift = -2.07 + 2.7 * rise - 0.87 * turn + 2.67 * away;
  const separation = 1.41 + 0.42 * glide + 0.13 * turn - 0.97 * away;
  const x = direction * (paired ? -separation : drift);
  const y = -0.46 + 2.82 * rise + 0.15 * Math.sin(local * 3.1) + 3.98 * away;
  const z = -2.4 + 4.05 * rise - 8.9 * away;
  const bank = paired ? -0.16 * glide + 0.21 * turn : 0.51 * glide - 0.22 * turn + 0.62 * away;
  const size = paired ? 0.81 : mentor ? 0.97 : 1.11;
  const scale = size * (0.19 + 0.81 * ease(local, 0.01, 1.79)) * (1 - 0.96 * away);
  return { x, y, z, scale, bank: direction * bank, direction, turn, away, local };
}

function fly(actor, time, paired) {
  const { model, head, limbs, pivot } = actor;
  const mentor = model.name === 'haemong';
  const route = arc(time, mentor, paired);
  const { x, y, z, scale, bank, direction, turn, away, local } = route;
  const sweep = Math.sin(4.2 * local - 0.4);
  const stretch = ease(local, 0, 1.38) - 0.63 * away;
  pivot.position.set(x, y, z);
  pivot.scale.setScalar(scale);
  pivot.rotation.set(-0.09 - 0.28 * away, bank * 0.71, -bank, 'ZXY');
  model.position.y = mentor ? -2.32 : -1.88;
  model.rotation.y = direction * (paired ? 0.12 + 0.25 * turn : 0.09);
  head.rotation.set(-0.07 + 0.055 * sweep, 0.15 * bank, 0.06 * direction + 0.12 * bank);
  for (const { arm, leg, sign } of limbs) {
    arm.rotation.z = sign * (-0.57 + 0.76 * stretch + 0.13 * sweep) + 0.37 * bank;
    arm.rotation.y = sign * (0.11 * Math.sin(local * 4.2 - 1.2) + 0.24 * away);
    leg.rotation.x = 0.22 + 0.23 * away + sign * (0.14 + 0.21 * Math.sin(4.2 * local - 1.22));
  }
}

// Cache world-space release points so the same frame has the same trail after a seek or resize.
const emissionRate = 48;
function releasePoints(actor, paired) {
  const wrists = actor.limbs.map(({ arm }) => arm.getObjectByName('Wrist'));
  const points = [];
  for (let index = 0; index < 4.43 * emissionRate; index++) {
    const time = index / emissionRate;
    fly(actor, time, paired);
    const source = index % 3 === 0 ? actor.model : wrists[index % 2];
    points.push(source.getWorldPosition(new Vector3()));
  }
  return points;
}

function drawTrail(pen, camera, points, time, mentor) {
  const { width, height } = pen.canvas;
  const unit = Math.min(width, height) / 1000;
  const position = new Vector3();
  pen.save();
  pen.globalCompositeOperation = 'destination-over';
  pen.shadowColor = mentor ? '#78dfff' : '#ffb72d';
  pen.shadowBlur = unit * 11;
  pen.fillStyle = mentor ? '#d3faff' : '#fff1b9';
  const first = Math.max(0, Math.floor((time - 1.04) * emissionRate));
  for (let i = first; i < points.length && i <= time * emissionRate; i++) {
    const age = time - i / emissionRate;
    const angle = i * 2.39996;
    const drift = 0.14 + age * 0.54;
    position.copy(points[i]);
    position.x += drift * Math.cos(angle);
    position.y += drift * Math.sin(angle) - age * 0.44;
    position.project(camera);
    const x = ((position.x + 1) * width) / 2;
    const y = ((1 - position.y) * height) / 2;
    const twinkle = 0.61 + 0.39 * Math.sin(angle + age * 9);
    const visibility = windowed(age, 0, 0.14, 1.04) * windowed(time, 0, 0.45, 8);
    pen.globalAlpha = visibility * (1 - ease(time, 4.4, 4.96)) * (0.54 + 0.46 * twinkle);
    if (i % 7 === 0) sparkle(pen, x, y, unit * (6 + 11 * twinkle));
    else {
      pen.beginPath();
      pen.arc(x, y, unit * (1.2 + 2.8 * twinkle), 0, Math.PI * 2);
      pen.fill();
    }
  }
  pen.restore();
}

export function createFlight(actors) {
  const trails = new Map();
  return (scene, time) => {
    const paired = scene === 'flight-together';
    const active = actors.filter(({ model }) => paired || scene === 'flight-' + model.name);
    for (const actor of active) {
      actor.model.visible = true;
      const key = scene + actor.model.name;
      if (!trails.has(key)) trails.set(key, releasePoints(actor, paired));
      fly(actor, time, paired);
    }
    return (pen, camera, clean) => {
      pen.save();
      pen.globalCompositeOperation = 'destination-in';
      pen.globalAlpha = ease(time, 0, 0.53) * (1 - ease(time, 4.03, 4.56));
      pen.fillRect(0, 0, pen.canvas.width, pen.canvas.height);
      pen.restore();
      if (clean) return;
      for (const { model } of active) {
        drawTrail(pen, camera, trails.get(scene + model.name), time, model.name === 'haemong');
      }
    };
  };
}
