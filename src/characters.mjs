import { legDimensions } from './gait.mjs';
import { hand } from './hands.mjs';
import { sleeve } from './sleeves.mjs';
import { addHead } from './face.mjs';
import { addTorso } from './outfit.mjs';
import { deform, group, oval, palette as color, point, revolve, sides, stroke } from './forms.mjs';

function foot(leg, fur) {
  const paw = revolve(leg, fur, [
    [0, 0],
    [48, 0],
    [65, 7],
    [75, 25],
    [75, 52],
    [65, 81],
    [64, 126],
    [64, 169],
    [0, 175],
  ]);
  paw.scale.z = 1.09;
  paw.position.z = 8;
  deform(paw, (p) => {
    if (p.z < 30 || p.y > 57) return;
    const groove = Math.exp(-(((Math.abs(p.x) - 24) / 4.5) ** 2));
    p.z -= 4.1 * groove * Math.min(1, (57 - p.y) / 17);
  });
}

function leg(root, { mentor, floating }, side) {
  const dimensions = legDimensions(mentor);
  const hip = group(root, side < 0 ? 'Leg.R' : 'Leg.L', [side * (mentor ? 94 : 81), dimensions.hip, 0]);
  hip.rotation.y = side * 0.145;
  if (floating) hip.rotation.x = side * 0.16 + 0.08;
  const lower = group(hip, 'Lower', [0, -hip.position.y, 0]);
  if (mentor) lower.scale.set(1.145, dimensions.scale, 1.14);
  foot(lower, mentor ? color.sun : color.cream);
  const fabric = mentor ? color.navy : color.blue;
  const shorts = revolve(lower, fabric, [
    [0, 140],
    [73, 140],
    [79, 144],
    [80, 172],
    [79, 209],
    [73, 232],
    [64, 254],
    [0, 258],
  ]);
  shorts.scale.z = 1.35;
  deform(shorts, (p) => {
    const tuck = Math.max(0, (p.y - 199) / 54);
    p.z *= 1 - 0.29 * tuck;
    p.x -= side * 13 * tuck;
  });
  if (!mentor) {
    const hem = revolve(lower, color.blue, [
      [0, 136],
      [75, 136],
      [81, 139],
      [81, 152],
      [79, 155],
      [0, 155],
    ]);
    hem.scale.z = 1.36;
    stroke(lower, color.hem, {
      path: (t) => point(80.7 * Math.sin(t * 6.283), 155, 109 * Math.cos(t * 6.283)),
      radius: 1.2,
      loop: true,
    });
  }
}

function armTargets({ mood, floating }, side) {
  if (mood === 'live')
    return [
      [side * 61, -91, -4],
      [side * 59, -190, 20],
    ];
  if (mood === 'strap' && side === -1)
    return [
      [-136, -215, 90],
      [-42, -75, 138],
    ];
  if (floating)
    return [
      [side * 84, -56, 16],
      [side * 177, -57 + side * 22, 48],
    ];
  if (mood === 'joy' && side === 1)
    return [
      [82, -102, 61],
      [176, -8, 125],
    ];
  if (mood === 'worry')
    return [
      [side * 76, -119, 67],
      [side * 11, -129, 178],
    ];
  return [
    [side * 61, -90, -7],
    [side * 58, -189 + side * 7, side === 1 ? 20 : 58],
  ];
}

function addArm(root, options, side) {
  const { mentor, mood } = options;
  const arm = group(root, side < 0 ? 'Arm.R' : 'Arm.L', [
    side * (mentor ? 150 : 138),
    mentor ? 589 : 448,
    0,
  ]);
  if (mentor) arm.scale.set(1.17, 1.3, 1.15);
  const { axis, wrist } = sleeve(arm, mentor, armTargets(options, side));
  const palm = group(arm, 'Wrist', wrist.toArray());
  const gripping = mood === 'strap' && side === -1;
  const wave = mood === 'joy' && side === 1;
  if (mood === 'live') {
    // Align the hand's long axis to the cuff before applying forearm rotation.
    palm.rotation.set(Math.asin(axis.z), 0, Math.atan2(-axis.x, axis.y), 'ZXY');
    palm.position.addScaledVector(axis, 4);
  } else if (gripping) {
    palm.rotation.z = -1.13;
    palm.rotation.y = 0.04;
  } else if (wave) {
    palm.rotation.z = -0.32;
    palm.position.addScaledVector(axis, 13);
  } else {
    palm.rotation.z = Math.atan2(-axis.x, axis.y);
    palm.rotateY(-side * 0.84);
  }
  hand(palm, {
    mentor,
    side: wave || gripping || mood === 'live' ? side : -side,
    pose: wave || mood === 'live' ? 'wave' : gripping ? 'grip' : 'rest',
  });
}

export function createCharacter(role, mood = 'smile') {
  const options = { mentor: role === 'haemong', floating: mood === 'sleep', mood };
  const root = group(null, role);
  const heightCorrection = options.mentor ? 1168 / 1152 : 1;
  root.scale.setScalar(heightCorrection / 250);
  addTorso(root, options);
  addHead(root, options);
  for (const side of sides) {
    leg(root, options, side);
    addArm(root, options, side);
  }
  return root;
}
