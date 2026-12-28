import { Euler, Quaternion, MathUtils } from 'three';
export const elbowAngle = 1.26;
export const bendSteps = 4;
export const duration = 8;
export const modes = ['Idle', 'Talk', 'Wave', 'Walk', 'Demo'];

const clamp = (v, min = 0, max = 1) => MathUtils.clamp(v, min, max);
const ease = (t, a, b) => MathUtils.smoothstep(t, a, b);
const windowed = (t, a, b, ramp) => ease(t, a, a + ramp) * (1 - ease(t, b - ramp, b));
const positive = (v) => Math.max(0, v);

function blink(time, mentor) {
  const beats = mentor ? [1.34, 3.24, 6.15] : [0.72, 2.92, 4.94, 5.23, 7.49];
  return Math.max(
    ...beats.map((t) => ease(time, t - 0.081, t + 0.012) * (1 - ease(time, t + 0.048, t + 0.175))),
  );
}

function idle(time, mentor) {
  const cycle = (Math.PI * time) / 4;
  const phase = mentor ? 1.3 : 0;
  const breath = Math.sin(3 * cycle + phase);
  return {
    breath,
    blink: blink(time, mentor),
    yaw: 0.013 * Math.sin(cycle + phase),
    nod: 0.013 * Math.sin(3 * cycle + phase - 0.7),
    roll: 0.015 * Math.sin(2 * cycle + phase),
    tilt: 0.009 * Math.sin(2 * cycle + phase - 0.53),
    brows: 0.08 * breath,
    ear: 0.029 * Math.sin(3 * cycle + phase - 1.4),
    sway: 0.023 * Math.sin(2 * cycle + phase),
    bag: 0.016 * Math.sin(3 * cycle + phase - 0.92),
  };
}

function glance(p, time, mentor, dialogue) {
  const start = (dialogue ? 0.58 : 1.12) + (mentor ? 0.29 : 0);
  const end = (dialogue ? 5.5 : 3.96) + (mentor ? 0.15 : 0);
  const sign = mentor ? -1 : 1;
  const look = windowed(time, start, end - 0.34, 0.21);
  const turn = windowed(time, start + 0.13, end, 0.63);
  const follow = windowed(time, start + 0.28, end + 0.12, 0.78);
  p.gaze = sign * look * (0.89 - 0.24 * turn);
  p.yaw += sign * turn * (dialogue ? 0.29 : 0.17);
  p.twist = sign * follow * (dialogue ? 0.074 : 0.041);
  p.nod -= sign * turn * (dialogue ? 0.074 : 0.044);
  p.roll += sign * follow * 0.028;
  p.brows += 0.18 * look;
}

function talk(p, time, mentor, start, end) {
  const local = (time + (mentor ? 0.67 : 0)) % 4;
  const syllables = [
    0.82, 0.39, 1, 0.1, 0.6, 0.46, 0.77, 0, 0, 0.71, 0.31, 0.9, 0.54, 0, 0.75, 0.4, 0.62, 0, 0, 0.91,
  ];
  const beat = local * 5;
  const speech = windowed(time, start, end, 0.16);
  const emphasize = windowed(time, start + 0.24, start + 1.01, 0.35);
  p.open = speech * syllables[Math.floor(beat)] * Math.sin(Math.PI * (beat % 1)) ** 1.55;
  p.round = 0.73 * positive(Math.sin(Math.PI * local * 2)) * speech;
  p.nod += 0.069 * emphasize - 0.016 * speech;
  p.brows += 0.17 * speech + 0.21 * emphasize;
  const side = mentor ? 'L' : 'R';
  const reach = windowed(time, start - 0.11, end + 0.09, 0.56);
  p['arm' + side] = 0.21 * reach + 0.05 * emphasize;
  p['swing' + side] = 0.65 * reach + 0.12 * emphasize;
  p['elbow' + side] = 0.27 * windowed(time, start, end + 0.14, 0.55) + 0.08 * emphasize;
  p['wrist' + side] = 0.075 * windowed(time, start + 0.27, end, 0.44);
  p['palm' + side] = 0.78 * windowed(time, start + 0.04, end + 0.06, 0.49);
  p['spread' + side] = 0.57 * windowed(time, start + 0.09, end, 0.43);
}

function wave(p, time, mentor, start, end) {
  const side = mentor ? 'L' : 'R';
  const sign = mentor ? 1 : -1;
  const phase = (time - start - 0.67) * Math.PI * (mentor ? 2.44 : 2.87);
  const lift = windowed(time, start, end, 0.64);
  const bend = windowed(time, start + 0.09, end - 0.05, 0.55);
  const hold = windowed(time, start + 0.46, end - 0.35, 0.29);
  p['arm' + side] = 1.2 * lift + 0.017 * hold * Math.sin(phase);
  p['swing' + side] = 0.19 * lift + 0.12 * (lift - bend);
  p['elbow' + side] = 0.87 * bend + 0.068 * hold * Math.sin(phase - 0.28);
  p['wrist' + side] = 0.31 * bend + 0.204 * hold * Math.sin(phase - 0.76);
  p['palm' + side] = windowed(time, start + 0.13, end - 0.1, 0.49);
  p['spread' + side] = windowed(time, start + 0.21, end - 0.12, 0.48);
  p.open = 0.69 * lift;
  p.roll -= sign * windowed(time, start + 0.16, end, 0.66) * 0.043;
  p.tilt += sign * lift * 0.018;
  p.brows += lift * 0.38;
}

function walk(p, time) {
  const phase = 2 * Math.PI * time;
  const stride = Math.sin(phase);
  p.bob = 9 * stride ** 2;
  p.tilt += 0.036 * stride;
  p.twist = 0.095 * stride;
  for (const [suffix, sign] of [
    ['L', 1],
    ['R', -1],
  ]) {
    const lift = positive(sign * Math.cos(phase));
    p['leg' + suffix] = sign * stride * 0.36 + lift * 0.32;
    p['knee' + suffix] = lift * 0.64;
    p['ankle' + suffix] = p['leg' + suffix] - p['knee' + suffix] + lift * 0.16;
    p['swing' + suffix] = -sign * stride * 0.39;
    p['toe' + suffix] = lift;
  }
}

export function sample(mode, role, seconds) {
  const time = seconds % duration;
  const mentor = role === 'haemong';
  const p = idle(time, mentor);
  if (mode === 'Idle' || mode === 'Demo') glance(p, time, mentor, mode === 'Demo');
  if (mode === 'Talk') talk(p, time % 4, mentor, 0.24, 3.72);
  if (mode === 'Walk') walk(p, time);
  if (mode === 'Wave') wave(p, time % 4, mentor, 0.24, 3.76);
  if (mode === 'Demo') {
    talk(p, time, mentor, mentor ? 3.12 : 1.03, mentor ? 5.08 : 2.87);
    const listen = mentor ? 2.1 : 4.14;
    p.nod += 0.079 * windowed(time, listen, listen + 0.69, 0.32);
    if (time >= 5.28) wave(p, time, mentor, mentor ? 5.44 : 5.61, 7.97);
  }
  return p;
}

function expression(mesh, pose) {
  const weights = mesh.morphTargetInfluences;
  const lid = pose[mesh.userData.lid === 1 ? 'blinkL' : 'blinkR'] ?? pose.blink ?? 0;
  if (mesh.userData.lid) {
    const gaze = (pose.gaze ?? 0) * (1 - lid);
    weights[0] = lid;
    if (weights.length > 1) {
      weights[1] = positive(-gaze);
      weights[2] = positive(gaze);
    }
  }
  if (mesh.userData.mouth) {
    const open = pose.open ?? 0;
    weights[0] = open * (1 - (pose.round ?? 0));
    weights[1] = open * (pose.round ?? 0);
  }
}

function poseArm(joint, value, sign, sway) {
  const bend = clamp(value('elbow'));
  const spread = value('spread');
  const swing = value('swing') + sign * sway;
  // Reserve space beside the cheek when the bent arm and hand both turn in.
  const reachLimit = 2.62 - elbowAngle * bend - 0.43 * positive(value('wrist'));
  const liftAngle = Math.min(value('arm'), reachLimit);
  joint('Arm').rotate(-swing, 0, sign * (liftAngle + 0.035), 'ZXY');
  joint('Elbow').rotate(0, 0, sign * elbowAngle * bend);
  const weights = Array.from({ length: bendSteps }, (_, i) =>
    positive(1 - Math.abs(bend * bendSteps - i - 1)),
  );
  joint('Sleeve').weights(weights);
  const palm = 1.21 * (1 - clamp(value('palm')));
  joint('Wrist').rotate(0, sign * palm, sign * value('wrist'), 'ZXY');
  const curl = positive(-spread);
  const digits = ['thumb', 'index', 'middle', 'ring'].map((key) => value(key) * (1 - curl));
  joint('Fingers').weights([...digits, positive(spread), curl]);
}

function setLimbs(parts, p, side) {
  const sign = side === 'L' ? 1 : -1;
  const joint = (key) => parts[key + side];
  const value = (key) => p[key + side] ?? 0;
  poseArm(joint, value, sign, p.sway ?? 0);
  joint('Leg').rotate(-value('leg'), 0, sign * value('abduct'));
  joint('Knee').rotate(value('knee'), 0, 0);
  joint('Ankle').rotate(-value('ankle'), 0, 0);
  joint('Foot').weights([value('toe')]);
  joint('Ear').rotate(0, 0, sign * (p.ear ?? 0));
  const lift = (p.brows ?? 0) + value('brow');
  joint('Brow').move(0, 10 * lift, -5 * lift);
}

function control(node) {
  const { position, quaternion, scale } = node;
  const pos = position.clone(),
    rot = quaternion.clone(),
    size = scale.clone();
  const offset = new Quaternion();
  const euler = new Euler();
  return {
    rotate(x, y, z, order = 'XYZ') {
      quaternion.copy(rot).multiply(offset.setFromEuler(euler.set(x, y, z, order)));
    },
    move(x, y, z) {
      position.set(x, y, z).add(pos);
    },
    stretch(x, y, z) {
      scale.set(x, y, z).multiply(size);
    },
    weights(values) {
      node.morphTargetInfluences.splice(0, values.length, ...values);
    },
  };
}

export function bindActor(actor) {
  const parts = {};
  const face = [];
  actor.traverse((node) => {
    if (node.userData.control) parts[node.userData.control] = control(node);
    if (node.userData.lid || node.userData.mouth) face.push(node);
  });
  return (pose) => {
    const breath = pose.breath ?? 0;
    parts.Spine.move(0, pose.bob ?? 0, 0);
    parts.Spine.stretch(1, 1 + 0.005 * breath, 1 + 0.004 * breath);
    parts.Spine.rotate(pose.lean ?? 0, pose.twist ?? 0, pose.tilt ?? 0);
    parts.Neck.rotate(pose.nod ?? 0, pose.yaw ?? 0, pose.roll ?? 0, 'YXZ');
    parts.Backpack?.rotate(pose.bag ?? 0, 0, pose.tilt ?? 0);
    parts.Philtrum?.weights([pose.open ?? 0]);
    for (const mesh of face) expression(mesh, pose);
    for (const side of ['L', 'R']) setLimbs(parts, pose, side);
  };
}
