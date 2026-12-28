import { MathUtils, Mesh, Shape, ExtrudeGeometry } from 'three';
import { box, group, material, oval, palette, point, sides, turn } from './forms.mjs';
import { legDimensions, solveLeg } from './gait.mjs';
import { sample } from './motion.mjs';
import { reachingArm, shoulder } from './spirit-circle.mjs';

export const arrivalScene = 'day1-luggage';
const ease = MathUtils.smootherstep;
const tread = 0.47;
const rise = 0.15;
const shell = material('Sea glass', 0x28b6c3, 0.38);
const trim = material('Lagoon piping', 0x086480);
const rib = material('Moulded ribs', 0x65d7d3);
const tag = material('Apricot luggage tag', 0xff623e);
const rail = material('Brushed aluminium', 0xdde7e4, 0.31);

function starPatch(parent) {
  const sticker = group(parent, 'Camp star', [-0.18, 0.08, 0.373]);
  for (const [size, color] of [
    [0.32, palette.milk],
    [0.255, palette.bag],
  ]) {
    const star = new Shape();
    for (let i = 0; i < 10; i++) {
      const radius = i % 2 ? size * 0.55 : size;
      const angle = 0.5 * Math.PI + (i * turn) / 10;
      const x = radius * Math.cos(angle);
      const y = radius * Math.sin(angle);
      if (i) star.lineTo(x, y);
      else star.moveTo(x, y);
    }
    star.closePath();
    const patch = new Mesh(
      new ExtrudeGeometry(star, {
        bevelThickness: 0.009,
        bevelSize: 0.018,
        bevelSegments: 4,
        depth: 0.012,
      }),
      color,
    );
    patch.position.z = color === palette.bag ? 0.018 : 0;
    sticker.add(patch);
  }
}

function suitcase(parent) {
  const luggage = group(parent, 'Cabin suitcase');
  const panel = (color, center, size, radius) => box(luggage, color, { center, size, radius });
  panel(trim, [0, 0, 0], [1.22, 1.47, 0.6], 0.14);
  for (const side of sides) {
    panel(shell, [0, 0, side * 0.185], [1.21, 1.46, 0.33], 0.14);
    panel(rail, [side * 0.265, 0.94, 0.105], [0.065, 0.59, 0.065], 0.03);
    for (const z of [-0.2, 0.2]) {
      panel(trim, [side * 0.433, -0.755, z], [0.17, 0.17, 0.14], 0.055);
      oval(luggage, palette.frames, [side * 0.433, -0.87, z], [0.122, 0.122, 0.083]);
      oval(luggage, rail, [side * 0.433, -0.87, z + 0.066], [0.055, 0.055, 0.025]);
    }
  }
  for (const x of [-0.4, -0.2, 0, 0.2, 0.4]) {
    panel(rib, [x, 0, 0.333], [0.082, 1.13, 0.08], 0.04);
  }
  panel(palette.navy, [0, 1.23, 0.105], [0.73, 0.145, 0.15], 0.067);
  starPatch(luggage);
  const label = group(luggage, 'Swing tag', [0.34, 0.67, 0.39]);
  box(label, tag, { center: [0, -0.17, 0], size: [0.234, 0.39, 0.05], radius: 0.025 });
  oval(label, palette.milk, [0, -0.052, 0.025], [0.034, 0.034, 0.01]);
  for (const y of [-0.18, -0.25]) {
    box(label, palette.milk, { center: [0, y, 0.025], size: [0.144, 0.026, 0.01], radius: 0.005 });
  }
  return { luggage, label };
}

function pullingPaw(luggage) {
  const paw = group(luggage, 'Wrapped around handle', [0.075, 1.23, 0.105]);
  oval(paw, palette.cream, [0, 0.08, 0.01], [0.176, 0.112, 0.132]);
  for (const x of [-0.095, 0, 0.095]) {
    oval(paw, palette.cream, [x, 0.014, 0.108], [0.068, 0.124, 0.07]);
  }
  oval(paw, palette.cream, [0.112, -0.018, -0.049], [0.086, 0.094, 0.078]);
  return group(paw, 'Pulling wrist', [0.135, 0.115, 0.056]);
}

function pushingPaw(luggage) {
  const paw = group(luggage, 'Braced against case', [-0.617, 0.015, 0.235]);
  oval(paw, palette.sun, [-0.087, 0, 0], [0.144, 0.175, 0.145]);
  for (const y of [-0.107, 0, 0.107]) {
    oval(paw, palette.sun, [-0.015, y, 0.106], [0.132, 0.073, 0.076]);
  }
  oval(paw, palette.sun, [-0.065, 0.16, -0.024], [0.079, 0.109, 0.086]);
  return group(paw, 'Pushing wrist', [-0.187, -0.036, 0]);
}

function climber(parent, member, wrist) {
  const { model, role } = member;
  parent.add(model);
  const joint = shoulder(model, 'R');
  const reach = reachingArm(parent, role);
  const start = point();
  return (beat, phase) => {
    const mentor = role === 'haemong';
    const step = beat + (mentor ? -0.13 : 0);
    const pose = expression(phase, mentor, step);
    const offset = climb(member, pose, step);
    const level = mentor ? 0 : 6;
    model.rotation.y = 1.44;
    model.position.set(
      (level - 3) * tread + offset.x,
      level * rise + offset.y,
      mentor ? -0.42 : 0.46,
    );
    member.apply(pose);
    reach(joint.getWorldPosition(start), wrist);
  };
}

// The planted foot travels with its tread. Lift the other foot before moving it past the riser.
function climb({ role, scale }, pose, beat) {
  const dimensions = legDimensions(role === 'haemong');
  const progress = beat - Math.floor(beat);
  const advance = ease(progress, 0.03, 0.78);
  const transfer = Math.sin(Math.PI * progress) ** 2;
  const pelvis = rise * (advance - 0.5) - 0.055 + 0.035 * transfer;
  for (const [side, parity] of [
    ['L', 0],
    ['R', 1],
  ]) {
    const planted = Math.abs(Math.floor(beat) % 2) === parity;
    const travel = planted ? 0 : 2 * ease(progress, 0.1, 0.97) - 1;
    const lift = planted ? 0 : rise * (2 * ease(progress, 0.03, 0.9) - 1) + 0.063 * transfer;
    const foot = {
      forward: ((travel + 0.5 - progress) * tread) / scale,
      height: lift / scale,
      pitch: planted ? 0 : -0.16 * transfer,
    };
    const angles = solveLeg(dimensions, foot, pelvis / scale);
    pose['leg' + side] = angles.hip;
    pose['knee' + side] = angles.knee;
    pose['ankle' + side] = angles.ankle;
  }
  return { x: 0.019 * Math.sin(turn * (progress - 0.5)), y: pelvis - rise * (progress - 0.5) };
}

function expression(phase, mentor, beat) {
  const pose = sample('Idle', mentor ? 'haemong' : 'mongmong', 0);
  const stride = Math.cos(beat * Math.PI);
  const glance = ease(phase, 1.2, 2.72) - ease(phase, 3.18, 4.75);
  const effort = Math.sin(beat * Math.PI) ** 2;
  pose.twist = -0.53 - 0.045 * stride - (mentor ? 0 : 0.28 * glance);
  pose.lean = (mentor ? 0.17 : 0.095) + 0.036 * effort;
  pose.tilt = 0.04 * stride;
  pose.nod = (mentor ? -0.21 : 0.02) + 0.057 * Math.sin(turn * beat);
  pose.yaw = mentor ? -0.27 + 0.19 * glance : -0.37 - 0.93 * glance;
  pose.gaze = mentor ? 0.42 : 0.38 - glance;
  pose.roll = 0.044 * stride;
  pose.open = 0.12 + (mentor ? 0.33 * effort : 0.5 * glance);
  pose.brows = 0.12 + 0.28 * glance;
  pose.blink = Math.max(0, Math.cos(phase * 2 + (mentor ? 1.6 : -1.3))) ** 130;
  pose.ear = 0.05 * Math.sin(turn * beat);
  pose.armL = 0.22;
  pose.swingL = 0.34 + 0.43 * stride;
  pose.elbowL = 0.18;
  return pose;
}

function lightSteps(parent) {
  const steps = Array.from({ length: 14 }, () => {
    const step = group(parent, 'Light step');
    const glass = material('Frosted glass', 0x87dae9);
    const rim = material('Warm edge', 0xffedb8);
    for (const surface of [glass, rim]) {
      surface.transparent = true;
      surface.depthWrite = false;
    }
    box(step, glass, { center: [0, -0.06, 0], size: [tread, 0.12, 1.68], radius: 0.047 });
    box(step, rim, { center: [0, -0.028, 0.83], size: [tread, 0.051, 0.068], radius: 0.025 });
    return { step, glass, rim };
  });
  return (beat, showSteps) => {
    const progress = beat - Math.floor(beat);
    steps.forEach(({ step, glass, rim }, index) => {
      step.visible = showSteps;
      if (!showSteps) return;
      const distance = index - 6 + 0.5 - progress;
      const intensity = 1 - ease(Math.abs(distance), 3.4, 6);
      step.position.set(distance * tread, (distance + 3) * rise - 0.035, 0.14 * distance);
      glass.opacity = 0.25 * intensity;
      rim.opacity = 0.71 * intensity;
    });
  };
}

function createArrival(parent, createMember) {
  const steps = lightSteps(parent);
  const { luggage, label } = suitcase(parent);
  const pull = climber(parent, createMember('mongmong'), pullingPaw(luggage));
  const push = climber(parent, createMember('haemong'), pushingPaw(luggage));
  return (phase, showSteps) => {
    const beat = (6 * phase) / turn;
    const lift = Math.sin(Math.PI * (beat - 0.12)) ** 2;
    luggage.position.set(-0.11 + 0.049 * Math.sin(turn * (beat - 0.4)), 1.523 + 0.137 * lift, 0.52);
    luggage.rotation.z = -0.395 + 0.083 * Math.sin(turn * (beat - 0.29));
    label.rotation.z = 0.18 + 0.26 * Math.sin(turn * (beat - 0.06));
    steps(beat, showSteps);
    pull(beat, phase);
    push(beat, phase);
  };
}

export function arrivalPlayers(stage, createMember) {
  const parent = group(stage, 'Arrival');
  let animate;
  return (active, phase, showSteps) => {
    parent.visible = active;
    if (!active) return;
    animate ??= createArrival(parent, createMember);
    animate(phase, showSteps);
  };
}
